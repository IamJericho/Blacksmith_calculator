# Outside-room occupancy — December 1, 2026

Orders now has an Outside rooms control group with Occupied toggles for C11 and C12. Marking a room occupied shows its outside-order card in All Orders and Outside Orders; marking it available removes the card. The Outside Orders count and Orders total include occupied outside rooms. The controls remain available when no rooms are occupied. Existing saved occupancy is retained; an absent occupancy list starts with no occupied outside rooms.

Occupancy uses the existing cloud-synced pickup-location section. Toggling occupancy preserves saved PINs and unrelated settings. C11 and C12 remain excluded from regular automatic room assignments even when available. Saving failures show a live error without applying the requested change.

Controls use existing button styles, native keyboard activation, stable room-specific accessible names and aria-pressed states. Fake-data validation covers toggling, reload persistence, card visibility, PIN preservation, and blocked writes. Screen-reader and iPhone Safari testing are not claimed. Published to GitHub Pages; the served HTML matches the tested update.
