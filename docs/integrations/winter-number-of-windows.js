// SIO WINTER_WINDOWS_01: Code-only mapping, required on post, omitted on ping.
// Buyer field: number_of_windows. Input/default blank to avoid raw-value fallback.
const n = Number(f.data?.windows_num_windows);
if (!Number.isInteger(n) || n < 1) return "";
if (n <= 2) return String(n);
if (n <= 5) return "3-5";
if (n <= 9) return "6-9";
return "10+";
