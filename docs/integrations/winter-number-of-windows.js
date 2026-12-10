// SIO WINTER_WINDOWS_01: Code-only mapping, required on post, omitted on ping.
// Buyer field: number_of_windows. Input/default blank to avoid raw-value fallback.
const bucket = String(f.data?.windows_count_bucket || "").trim().toLowerCase();
if (["1", "2", "3-5", "6-9", "10+"].includes(bucket)) return bucket;
if (["10-14", "15-19", "20+", "whole home", "whole-home project"].includes(bucket)) return "10+";
// Never interpret an old tab's ambiguous 6+ answer as 6-9.
return "";
