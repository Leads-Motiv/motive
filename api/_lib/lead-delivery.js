"use strict";

const { waitUntil } = require("@vercel/functions");

const WRITE_TIMEOUT_MS = 2_000;

function logCapture(logger, event, detail = {}) {
  // Capture diagnostics must never throw into the lead pipeline or expose PII.
  try { logger.log(JSON.stringify({ event, ...detail })); } catch { /* best effort */ }
}

function buildDeliveryRecord({ lead, sourceTag, sio, env, now = () => new Date() }) {
  // These identify the server-selected SIO credential, never a buyer inferred from a tag.
  const prefix = sio.page === "partner" ? "SI_CAPTURE_PARTNER_" : "SI_CAPTURE_";
  const configuredId = String(env[`${prefix}VENDOR_CAMPAIGN_ID`] || "");
  const campaignId = /^[1-9]\d*$/.test(configuredId) ? Number(configuredId) : null;
  const uuid = String(env[`${prefix}CAMPAIGN_UUID`] || "");
  return {
    email_raw: lead.email,
    phone_raw: lead.phone_primary,
    sio_confirmation_id: sio.confirmation_id ?? null,
    vendor_response_price: sio.price ?? null,
    buyer_revenue: null,
    vendor_cost: null,
    sio_vendor_campaign_id: Number.isSafeInteger(campaignId) ? campaignId : null,
    campaign_id: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(uuid) ? uuid : null,
    source_tag: sourceTag,
    delivered_at: now().toISOString(),
    external_lead_id: lead.lead_id,
    attribution_evidence: {
      source: "lander_server_config",
      credential_source: sio.credential_source || "unknown",
      buyer_attribution: "unavailable_in_sio_response"
    }
  };
}

async function recordLeadDelivery({ lead, sourceTag, sio, env, fetchImpl, logger }) {
  try {
    const response = await fetchImpl(
      `${env.SUPABASE_URL.trim().replace(/\/+$/, "")}/rest/v1/fact_lead_delivery`,
      {
        method: "POST",
        headers: {
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify(buildDeliveryRecord({ lead, sourceTag, sio, env })),
        redirect: "error",
        signal: AbortSignal.timeout(WRITE_TIMEOUT_MS)
      }
    );
    if (!response.ok) {
      logCapture(logger, "supabase_delivery_failed", { reason: "http_error", status: response.status });
      return;
    }
    logCapture(logger, "supabase_delivery_recorded", { lead_id: lead.lead_id });
  } catch (error) {
    logCapture(logger, "supabase_delivery_failed", {
      reason: ["TimeoutError", "AbortError"].includes(error?.name) ? "timeout" : "request_failed"
    });
  }
}

function scheduleLeadDeliveryRecord({
  lead, sourceTag, sio, env = process.env, fetchImpl = globalThis.fetch,
  logger = console, waitUntilImpl = waitUntil
}) {
  try {
    // Preview/test deployments never write production delivery facts.
    if (!sio.accepted || env.VERCEL_ENV !== "production") return;
    if (!env.SUPABASE_URL?.trim() || !env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
      logCapture(logger, "supabase_delivery_skipped", { reason: "missing_environment" });
      return;
    }
    // Do not await this: SIO/GHL results and the response remain authoritative.
    waitUntilImpl(recordLeadDelivery({ lead, sourceTag, sio, env, fetchImpl, logger }));
  } catch {
    logCapture(logger, "supabase_delivery_schedule_failed");
  }
}

module.exports = { scheduleLeadDeliveryRecord, buildDeliveryRecord };
