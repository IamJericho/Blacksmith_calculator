# Outside-room PIN refresh — December 1, 2026

Outside-room cards for C11 and C12 include a **Refresh PIN** button alongside Edit and Copy pickup instructions. Clicking it saves a different four-digit PIN using the existing cloud-synced outside-room settings, then updates the card and pickup instructions. A normal page refresh does not regenerate a saved PIN. If saving fails, the displayed PIN remains unchanged and a status message explains the failure. The in-game vault PIN must still be changed to match.

The button uses the existing secondary-button style, a vault-specific accessible name, native keyboard activation and the existing live status region. Validation uses fake room settings to check distinct PIN generation, persistence, updated copy text and failed storage. Published to GitHub Pages; the served owner-page HTML matches the tested file.
