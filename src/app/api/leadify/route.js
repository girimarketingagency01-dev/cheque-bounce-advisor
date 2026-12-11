
import { google } from "googleapis";
import { randomUUID } from "crypto";

async function saveToGoogleSheets(lead) {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const sheets = google.sheets({ version: "v4", auth });

  let additionalDetails = "";

  if (lead.fields) {
    try {
      const parsed =
        typeof lead.fields === "string"
          ? JSON.parse(lead.fields)
          : lead.fields;

      additionalDetails = JSON.stringify(parsed);
    } catch {
      additionalDetails = String(lead.fields);
    }
  }

  const dateTime = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(new Date());

  const row = [
    randomUUID(),
    dateTime,
    lead.name || "",
    lead.phone || "",
    "",
    "",
    "",
    "New",
    "",
    "",
    lead.source || "Website",
    lead.form_name || "Website Form",
    lead.page_url || "",
    lead.email || "",
    lead.matter || "",
    additionalDetails,
  ];

  await sheets.spreadsheets.values.append({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range: `${process.env.GOOGLE_SHEET_NAME}!A:P`,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [row],
    },
  });
}

export async function POST(request) {
  try {
    const contentType = request.headers.get("content-type") || "";
    const requestCopy = request.clone();

    let lead = {};

    if (contentType.includes("application/json")) {
      lead = await requestCopy.json();
    } else if (contentType.includes("multipart/form-data")) {
      const formData = await requestCopy.formData();

      for (const [key, value] of formData.entries()) {
        if (typeof value === "string") {
          lead[key] = value;
        }
      }
    }

    const body = await request.arrayBuffer();

    const response = await fetch(
      "https://chequebounceadvisor.com/old-web/wp-json/leadify/v1/lead",
      {
        method: "POST",
        headers: {
          "Content-Type": contentType,
        },
        body,
        cache: "no-store",
      }
    );

    const responseText = await response.text();

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      data = {
        success: false,
        message: responseText || "Leadify returned an invalid response.",
      };
    }

    if (!response.ok || data?.success === false) {
      return Response.json(data, {
        status: response.status,
      });
    }

    try {
      await saveToGoogleSheets(lead);

      return Response.json(
        {
          ...data,
          sheetsSaved: true,
        },
        {
          status: response.status,
        }
      );
    } catch (sheetError) {
      console.error("Google Sheets Save Error:", sheetError);

      return Response.json(
        {
          ...data,
          sheetsSaved: false,
        },
        {
          status: response.status,
        }
      );
    }
  } catch (error) {
    console.error("Leadify Proxy Error:", error);

    return Response.json(
      {
        success: false,
        message: error?.message || String(error),
        error: String(error),
      },
      {
        status: 500,
      }
    );
  }
}
