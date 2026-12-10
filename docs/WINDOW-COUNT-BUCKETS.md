# Champion window counts - review branch

10 December 2026. Based on production/main 5d8b2684077828370d83e316084d8b294d67688c in Leads-Motiv/motive (Vercel cwae-windows). Production HTML matched that commit before editing. No production deployment is authorised by this branch.

Main form choices: 3-5, 6-9, 10+. Client representative numbers: 3, 6, 10. The existing server independently recomputes the number from the selected window_count; it does not trust the browser's numeric field. Existing Partner choices and server eligibility remain unchanged. Legacy 6+ submissions from open tabs remain accepted for BirdDog.

BirdDog campaigns 1005282 and 1005285 were read live: both already map numeric counts >=6 to Window Replacement: 6+ Windows. Neither integration was changed. Credential-free taskName mapping fixtures record that read-back for regression testing.

WINTER_WINDOWS_01 (1005893) now has a required post-only number_of_windows Code mapping. See integrations/winter-number-of-windows.js for its exact code; source and default inputs are blank, with the code reading data.windows_num_windows. All other 22 mappings are unchanged. Internal SIO transformation checks verified three post buckets and omission on ping, without buyer requests. Winter remains disabled.

Do not enable Winter until this form change is deployed and older 6+ submissions are accounted for: their representative value 6 cannot distinguish 6-9 from 10+. No live sale or buyer acceptance is claimed by transformation-only tests.

Verification: all 69 Node tests pass, including form-to-server-to-SIO count propagation, both recorded BirdDog transforms, Winter buckets, legacy compatibility, query-only test mode, source attribution and capture/rejection regressions. No real lead was submitted.
