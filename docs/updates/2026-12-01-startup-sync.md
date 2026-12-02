# Startup-only sync conflicts — December 1, 2026

## Reproduced path and fix

A restored device could report another conflict after reload when page initialization derived local values (such as crafting totals) and the cloud revision advanced. The old check compared the already-initialized local data with the saved cloud baseline, so it could classify startup-generated changes as unsynced work.

The sign-in gate now captures an in-memory, account-scoped data baseline before operational page scripts run. Cloud sync waits until page initialization completes before capturing the second baseline. Only when the first baseline matches the last synced copy, the account matches, and the current data still matches the second baseline can these startup-only changes be treated as clean for receiving a newer cloud copy. It keeps and verifies a recovery snapshot before replacement. Actual changes made before startup, after initialization, or during recovery storage still prevent replacement. No whole-cloud upload or production data replacement was performed by this update.

Internal-page conflicts list differing section names without exposing record contents. Passwords, account access and backend storage are unchanged. An affected phone has not been directly inspected; this resolves the reproduced code path and requires a retry on that device to confirm its symptom is resolved.

## Validation

Eleven fake-data checks pass: existing recovery safeguards, the startup-only conflict reproducer, pre-existing unsynced edits, edits during the cloud check, account isolation, blocked recovery storage, and initialization ordering. Against the previous sync code, the new startup regression checks fail as expected. External asset versions are bumped; inline scripts and CSP hashes are unchanged. No complete accessibility or physical iPhone Safari test is claimed. Published to GitHub Pages; the live page and both updated scripts match the tested files. The affected phone still needs to retry to confirm its symptom is resolved.
