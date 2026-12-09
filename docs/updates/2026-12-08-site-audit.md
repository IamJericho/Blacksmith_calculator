# December 8, 2026 — site audit fixes

- Cloud sync ignores read-only pickup previews when looking for drafts. Failed restores retain edits made during recovery and pause automatic sync until recovery is checked.
- Cloud and file restores validate active and archived records before replacing data. An internal order ID, customer text, and item text are required. Older optional fields and pasted Discord formatting remain accepted.
- Materials and Items calculate report results in memory. Processing snapshots are retained when orders are marked for processing, and manually corrected dates are saved separately. Imported timestamps without a timezone are treated as Central calendar dates for reporting.
- Archiving updates active orders and History together, with rollback if a storage write fails.
- Recovery lists read an account-scoped metadata index. A full backup is loaded only when selected for download.
- Tek Revenue and courier payments recognize the same Tek units, including TC.
- Removed unused frontend scripts and linked the published release notes to their verified builds.

Publication is pending.
