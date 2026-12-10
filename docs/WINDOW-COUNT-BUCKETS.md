# Champion window counts

10 December 2026. Release approved after real protected-preview desktop (1440x1000) and mobile (390x844) screenshots. Main form presents 3-5 / 6-9 / 10+, still two steps. All three choices selectable without horizontal overflow or script errors. Existing Partner form remains unchanged.

The server independently normalizes window_count and keeps windows_num_windows as 3/6/10 for existing BirdDog campaigns 1005282 and 1005285. Their live-read mappings are unchanged: >=6 still becomes Window Replacement: 6+ Windows.

Optional SIO vertical field data.windows_count_bucket preserves the exact form answer. It is not required globally and does not change existing field requirements. WINTER_WINDOWS_01 (1005893) maps this exact answer to number_of_windows; Partner 10-14 / 15-19 / 20+ / Whole home also map to 10+. A Winter-only pre-auction allowlist admits unambiguous buckets and excludes missing/legacy 6+ answers. This prevents an old open tab being mispriced as 6-9 while preserving BirdDog delivery. Prices, caps, ZIPs, schedules and BirdDog mappings are unchanged.

Release order: merge this branch, verify production, then activate Winter. The old main-form 6+ answer remains server-compatible for BirdDog. Query-only test mode, capture, guard logging, source tags and two-step layout are preserved.

Verification: all 70 Node tests passed; real SIO internal transformations verified each count and deliberately rejected legacy 6+ for Winter, without buyer requests. The screenshot HTML is byte-identical to this release. A production test and activation read-back follow the deployment. Exclusive auction routing does not imply both buyers receive a post from one submission.

Production release verified: d557f0ef91b21e20c5d1acc2f305e0db0867a1a6. Winter activated and read back active. One authorised fictitious 10+ form submission passed TrustedForm and reached GHL, but SIO returned HTTP 401 before either buyer received it. Parent vendor 1001192 CHAMP1_WM_01 - Stream is disabled and belongs_to_stream=true; child campaign 1004408 is active. Parent/account/credential routing was not changed. This blocks live buyer verification and needs an explicit decision; no duplicate test lead was sent. The QA attempt is registered unsold/nonbillable.
