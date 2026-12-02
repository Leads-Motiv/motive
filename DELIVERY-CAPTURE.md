# Delivery capture

The production writer sends `vendor_response_price` (SIO's vendor-facing response price), not the deprecated `sale_price` input. It leaves `buyer_revenue` and `vendor_cost` NULL: acceptance/returned price is not buyer-side financial evidence.

Production capture also writes `sio_vendor_campaign_id` and the matching warehouse `campaign_id`, using the server-only SI_CAPTURE_* variables in .env.example. These identify the actual vendor campaign associated with each selected SIO credential, not a buyer inferred from a source tag. Check these bindings when changing SIO keys. `campaign_id` links to the vendor dimension and its vendor identity. Missing or malformed capture configuration remains unknown instead of guessed. `source_tag` uses the exact existing SIO-resolved value.

No additional network request is introduced. The existing waitUntil background write, two-second timeout and swallowed failures remain; capture does not change the lead result, SIO post, GHL path or validation. Test-endpoint successes can be captured and must not be mistaken for production sales.

Buyer identity, buyer campaign, transaction trace, buyer revenue and cost still need transaction-specific SIO evidence. The currently available lander response and supported reporting tools do not provide an exact automated transaction enrichment feed. These changes do not claim end-to-end buyer attribution. Do not hardcode a buyer or infer one from a campaign label. Operational reference: Command Center docs/SYSTEM.md (migration 069 and writer release).
