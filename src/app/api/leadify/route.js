import { google } from "googleapis";
import { randomUUID, createHash } from "crypto";

function parseFields(fields) {
  if (!fields) return {};

  if (typeof fields === "object") {
    return fields;
  }

  try {
    return JSON.parse(fields);
  } catch {
    return {};
  }
}

function sha256(value) {
  return createHash("sha256")
    .update(value)
    .digest("hex");
}

function normalizePhone(phone) {
  let digits = String(phone || "").replace(/\D/g, "");

  // Indian 10-digit mobile number
  if (digits.length === 10) {
    digits = `91${digits}`;
  }

  return digits;
}

function getCookie(request, cookieName) {
  const cookies = request.headers.get("cookie") || "";

  const cookie = cookies
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${cookieName}=`));

  return cookie ? cookie.substring(cookieName.length + 1) : "";
}

async function sendMetaCapiEvent(lead, request, eventId) {
  const accessToken = process.env.META_ACCESS_TOKEN;
  const datasetId = process.env.META_DATASET_ID;

  if (!accessToken || !datasetId) {
    console.warn("Meta CAPI: Missing environment configuration.");
    return false;
  }

  const nestedLead =
    lead.data && typeof lead.data === "object"
      ? { ...lead.data, ...lead }
      : lead;

  const fields = parseFields(nestedLead.fields);

  const name =
    nestedLead.name ||
    nestedLead.fullName ||
    nestedLead.contactPerson ||
    nestedLead.customerName ||
    fields.name ||
    fields.fullName ||
    fields.contactPerson ||
    fields.customerName ||
    "";

  const phone = normalizePhone(
    nestedLead.phone ||
    nestedLead.mobile ||
    fields.phone ||
    fields.mobile ||
    ""
  );

  const email = String(
    nestedLead.email || fields.email || ""
  )
    .trim()
    .toLowerCase();

  const userData = {
    client_user_agent: request.headers.get("user-agent") || "",
  };

  if (phone) {
    userData.ph = [sha256(phone)];
  }

  if (email) {
    userData.em = [sha256(email)];
  }

  const firstName = String(name).trim().split(/\s+/)[0];

  if (
    firstName &&
    !["website", "unknown", "na"].includes(firstName.toLowerCase())
  ) {
    userData.fn = [sha256(firstName.toLowerCase())];
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  const clientIp =
    forwardedFor?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip");

  if (clientIp) {
    userData.client_ip_address = clientIp;
  }

  const fbp = getCookie(request, "_fbp");
  const fbc = getCookie(request, "_fbc");

  if (fbp) userData.fbp = fbp;
  if (fbc) userData.fbc = fbc;

  const eventSourceUrl =
    nestedLead.page_url || request.url;

  const payload = {
    data: [
      {
        event_name: "Lead",
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId,
        action_source: "website",
        event_source_url: eventSourceUrl,
        user_data: userData,
        custom_data: {
          form_name: nestedLead.form_name || "Website Form",
          source: nestedLead.source || "Website",
        },
      },
    ],
  };

  try {
    const metaResponse = await fetch(
      `https://graph.facebook.com/v25.0/${datasetId}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        cache: "no-store",
      }
    );

    const metaResult = await metaResponse.json();

    if (!metaResponse.ok) {
      console.error(
        "Meta CAPI Error:",
        metaResult?.error?.message || "Meta event was rejected."
      );

      return false;
    }

    console.log(
      "Meta CAPI Lead Event Accepted:",
      metaResult.events_received
    );

    return true;
  } catch (error) {
    console.error("Meta CAPI Connection Error:", error.message);
    return false;
  }
}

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

    // Meta Conversions API
    const metaEventId = randomUUID();

    const metaSent = await sendMetaCapiEvent(
      lead,
      request,
      metaEventId
    );

    // Google Sheets
    try {
      await saveToGoogleSheets(lead);

      return Response.json(
        {
          ...data,
          sheetsSaved: true,
          metaSent,
          metaEventId,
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
          metaSent,
          metaEventId,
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