# Remove and restore blueprints — December 11, 2026

Remove from library hides built-in and custom blueprints from library results and new-order choices, including the public calculator after the removal saves to cloud and the calculator refreshes. The existing public response cache can take up to 30 seconds to update.

Removed blueprints provides Restore controls. Restoring makes a blueprint orderable again when it is otherwise offered for sale. Recipes, prices and existing orders are preserved. Removal clears selected quantities for unavailable items.

Validation used fake data: 66 Worker tests passed; frontend checks verified hidden rows, cleared quantities and restoration. A local Chrome fixture verified that removing a custom blueprint removes its order quantity selector and restoring returns it. Status announcements and focus return were checked; full accessibility and physical-device coverage are not claimed. Published and verified: Worker version 5c7fe132-7584-45b4-b6a8-b76ffc23eb44 is active, the public catalog returns availability metadata, GitHub Pages deployment succeeded, and live owner/customer pages and shared scripts match the tested files.
