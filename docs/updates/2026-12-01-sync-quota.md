# Browser storage quota recovery — December 1, 2026

## Cause and change

The phone reported “The quota has been exceeded” during a cloud load. The sync implementation stored a full comparison baseline in localStorage, alongside operational records and sometimes a full legacy automatic backup. Those duplicates can exhaust localStorage even when IndexedDB still has room. The earlier startup-conflict fix did not address this separate quota failure.

The full comparison state now lives in account-scoped IndexedDB storage. Only a small revision/save-time hint remains in localStorage. Existing comparison metadata is migrated and read back before its large localStorage duplicate is replaced. Legacy automatic backups are likewise copied into Recovery copies, verified byte-for-byte, and only then removed from localStorage. Automatic cloud updates no longer create the redundant localStorage backup. An unavailable or failed recovery database stops the operation with the existing copies retained. Genuine cloud/local conflicts still pause; this does not choose which operational copy to keep.

Cloud saving includes **Download this device’s data**, which needs no cloud connection or additional localStorage write. If comparison storage is missing, startup pauses; an explicit cloud load still retains a recovery copy before restoring. No cloud backup replacement or forced upload was performed by this work.

## Validation

Seventeen fake-data tests pass, including metadata writes under quota pressure, migration failure and read-back verification failure, persistence through a new page, account isolation, startup-only conflicts, and preservation of genuine edits. A real local Chrome fixture deliberately filled its isolated localStorage until QuotaExceededError, then migrated the comparison state and legacy backup, displayed both retained recovery copies, reloaded, and reached Cloud: Saved. All fixture uploads were disabled. This is not a physical iPhone Safari verification.

The new export uses existing button styling and the live status region. Full accessibility conformance and assistive-technology coverage are not claimed. Published to GitHub Pages; the live page and sync script match the tested files. A retry on the affected phone is still needed to confirm its result.
