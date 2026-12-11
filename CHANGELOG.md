# Blacksmith update log

Dated, readable records for ChatGPT, Codex and the owner. This log begins with November 7, 2026; earlier repository commits remain the source for older changes. Current source may supersede a dated snapshot.

## December 11, 2026 — remove and restore library listings

The blueprint editor now offers Remove from library. Removed listings stay out of library results and can be restored from Removed blueprints. Removal also hides built-in and custom blueprints from new-order choices and the customer calculator after cloud save and refresh. Existing orders are preserved. [Update details](docs/updates/2026-12-11-blueprint-removal.md)

## December 11, 2026 — simplify blueprint classification

Blueprint type now determines regular/platform saddle placement and equipment category. Saddle blueprints no longer repeat the same choice under Shop section; equipment keeps its distinct tier selection. [Update details](docs/updates/2026-12-11-blueprint-type.md)

## December 10, 2026 — save changes across shared operational data

With a compatible Worker, routine saves send changed orders, history records, blueprints, inventory, rooms, and settings. The Worker checks for overlapping edits and commits each batch together. Deliberate backup restores still use the full snapshot. Published December 11, 2026, after Worker-first deployment and verification. [Update details](docs/updates/2026-12-10-order-patch.md)

## December 10, 2026 — edit Blueprint Library names

Built-in blueprints now have an editable library display name. Renaming one preserves its catalog identity, recipe, stats and price. Pending publication. [Update details](docs/updates/2026-12-10-blueprint-names.md)

## December 9, 2026 — require current cloud data before editing

The signed-in order desk checks the shared cloud copy on open, reconnect, and return to the foreground. If a cached copy differs and there are no edits from the current session, the cloud copy replaces it after a local recovery copy is verified. Operational writes are blocked while offline or waiting for a cloud check. Saves still use the shared revision to protect simultaneous online changes. Pending publication. [Update details](docs/updates/2026-12-09-cloud-first.md)

## December 9, 2026 — compare packing quantities during cloud sync

Sync treats an omitted packing count and zero as equivalent. Conflict details show the differing packed items and quantities. Pending publication. [Update details](docs/updates/2026-12-09-sync-differences.md#packing-counts)

## December 9, 2026 — cloud sync difference details

Cloud conflicts now show the affected orders, settings and vaults, with the side that changed when a last-sync baseline is available. Pending publication. [Update details](docs/updates/2026-12-09-sync-differences.md)

## December 9, 2026 — recognize changes already in cloud

A device can automatically catch up when its last-synced baseline shows that its local changes are already in the newer cloud copy. Pending publication. [Update details](docs/updates/2026-12-09-cloud-already-saved.md)

## December 9, 2026 — synchronize past cached crafting totals

Blacksmith can receive a newer cloud copy when the phone only differs from its last baseline by cached crafting totals. Conflict status identifies the differing sections. Pending publication. [Update details](docs/updates/2026-12-09-sync-crafting-cache.md)

## December 8, 2026 — site audit fixes

Cloud sync ignores read-only previews and protects edits during a failed restore. Cloud and file restores validate order records before replacement. Analytics reports no longer write derived records to shared settings, and imported dates and Tek payments are handled consistently. Active orders and History are updated together when archiving. Recovery copies are listed without loading their contents. Removed unused scripts and reconciled deployment notes. Pending publication. [Update details](docs/updates/2026-12-08-site-audit.md)

## December 8, 2026 — cloud load diagnostics

Cloud saving distinguishes failed browser requests from service errors and shows the HTTP status when available. Automatic sync retries transient reads when the browser is online. Pending publication. [Update details](docs/updates/2026-12-08-cloud-load-diagnostics.md)

## December 7, 2026 — outside face-to-face message opening

Outside-order face-to-face messages include the prepayment option in the opening paragraph. Published. [Update details](docs/updates/2026-12-07-outside-f2f-intro.md)

## December 7, 2026 — use offline vaults for Outside Orders

Offline A and B vaults can be designated for Outside Orders from the Offline Locations filter. Published. [Update details](docs/updates/2026-12-07-offline-outside-locations.md)

## December 6, 2026 — outside room status and PINs

Available rooms have a green status button. Occupied rooms have a red button and receive a PIN when occupied. Copy message is available on the compact card, below Refresh PIN on mobile. Published. [Update details](docs/updates/2026-12-06-outside-room-pins.md)

## December 4, 2026 — match customer names and Discord IDs both ways

Edit customer uses both name fields to find a known Discord ID and can suggest a saved name for an ID-only order. Published. [Update details](docs/updates/2026-12-04-history-customer.md#matching-in-both-directions)

## December 4, 2026 — suggest a known Discord ID

Edit customer suggests an ID from same-name History orders when they agree and requires a valid ID to link other orders. Published. [Update details](docs/updates/2026-12-04-history-customer.md#reuse-an-id-from-order-history)

## December 4, 2026 — link earlier orders by customer name

Edit customer can link other orders with the same name and a missing Discord ID, even across different dates. Published. [Update details](docs/updates/2026-12-04-history-customer.md#link-orders-by-name)

## December 4, 2026 — dark-mode dropdown arrow

The Order History Discord ID dropdown and other order-page selects show one arrow in dark mode. Published. [Update details](docs/updates/2026-12-04-history-customer.md#dark-mode-dropdown)

## December 4, 2026 — edit Discord IDs in Order History

Edit customer on a historical order to add a Discord user ID or mention. Filter for missing or repeated Discord IDs. Adding an ID also fills exact duplicate orders with missing IDs. Published. [Update details](docs/updates/2026-12-04-history-customer.md)

## December 4, 2026 — outside room occupancy controls

Outside rooms change occupancy without a confirmation message. Choose Buying or Selling after marking a room occupied. Cards start minimized with vault, occupancy, and trade status visible. Occupied rooms show trade controls in the compact view, and the selected button indicates the current trade type. Refresh PIN is available in the compact view and updates the card without a success message. Expanded occupied rooms offer face-to-face trade and updated Vault and Dedi messages. Published. [Update details](docs/updates/2026-12-04-outside-rooms.md)

## December 3, 2026 — outside buying and selling rooms

Room C now includes C13 and C14. Each outside-room card has Buying/Selling controls, a text badge and matching blue/green accents. The mode saves per room and is included in copied instructions. [Update details](docs/updates/2026-12-03-outside-trades.md)

## December 1, 2026 — reduce browser storage used by cloud sync

Cloud comparison data now uses separate browser storage, and older automatic backups are migrated and verified before their localStorage duplicates are removed. Cloud saving also offers a direct device-data download. [Update details](docs/updates/2026-12-01-sync-quota.md)

## December 1, 2026 — prevent startup-only cloud conflicts

Sync now compares the account’s data before and after page initialization, so startup-derived values do not masquerade as unsynced edits when cloud data advances. Genuine edits still pause synchronization, with section names shown for internal-page conflicts. [Update details](docs/updates/2026-12-01-startup-sync.md)

## December 1, 2026 — room controls stay on each card

The Outside Orders view always shows both C11 and C12. Each Occupied toggle sits beside its room’s Edit, Refresh PIN and Copy controls. The tab count and All Orders still count/show only occupied rooms. [Update details](docs/updates/2026-12-01-outside-card-controls.md)

## December 1, 2026 — outside-room occupancy

C11 and C12 have saved Occupied toggles. Occupied rooms appear as Outside Orders in the order list; available rooms do not. Both remain dedicated to outside orders. [Update details](docs/updates/2026-12-01-outside-occupancy.md)

## December 1, 2026 — refresh outside-room PINs

Outside-room cards have a Refresh PIN button beside Edit and Copy pickup instructions. It saves a different four-digit PIN and updates the displayed instructions. Page refreshes retain the saved PIN. [Update details](docs/updates/2026-12-01-outside-pins.md)

## December 1, 2026 — cloud recovery safeguards

Cloud loads retain and verify a separate browser recovery copy before replacing device data. Recovery copies can be downloaded from Cloud saving. Missing storage or edits made during backup stop replacement. A Worker parsing optimization reduces login CPU work without changing password hashing. Published to GitHub Pages; the live owner page references the new asset version and the served script matches the tested file. [Update details](docs/updates/2026-12-01.md)

## November 30, 2026 — Item Analytics category tabs

Item Analytics shows the top 25 overall or within the selected catalog category. Materials and Items now include historical imports using the Tek Revenue date when the crafting date is missing. Published. [Update details](docs/updates/2026-11-30.md)

## November 29, 2026 — saved sign-in and pasted orders

If a connection problem interrupts a saved sign-in, the sign-in page offers a retry and checks again when the browser comes online. Published. [Update details](docs/updates/2026-11-29.md)

Paste orders accepts compact Discord orders with comma-separated items and optional customer names. The paste field decodes URL-encoded order messages copied on mobile. Published. [Update details](docs/updates/2026-11-29.md#paste-orders)

## November 24, 2026 — retain outside-order PINs

Outside-order PINs persist across page refreshes in the existing cloud-synced settings. Dedicated outside-order locations C11 and C12 are separate from regular order rooms. [Update details](docs/updates/2026-11-24.md)

## November 18, 2026 — add blueprints

Add blueprints through the same modal used for editing, with optional shop listing, calculated recipe price and Tek surcharge. The library displays alphabetical category sections and alphabetical blueprint cards. [Update details](docs/updates/2026-11-18.md)

## November 17, 2026 — outside-order pickup PINs

Outside-order pickup instructions automatically fill an editable four-digit vault PIN. [Update details](docs/updates/2026-11-17.md)

## November 15, 2026 — Discord name in pasted orders

Recognize a Discord mention after Name with or without a colon. [Update details](docs/updates/2026-11-15.md)

## November 14, 2026 — Undo completed pickup

Undo restores the original pickup location and PIN. [Update details](docs/updates/2026-11-14.md)

## November 13, 2026 — Blueprint Library editing

Added an Edit button to blueprint cards, with recipe pricing and editable surcharges. [Update details](docs/updates/2026-11-13.md)

## November 11, 2026 — Tek Revenue

Added a report for recorded Tek payments under Analytics with the same period controls as Item Analytics. [Update details](docs/updates/2026-11-11.md)

## November 11, 2026 — individual packing checklists

Fully packed items appear below items still to pack on individual order checklists. The Processing page also places fully crafted items last in each order’s crafting checklist and checks the box only once the full quantity is crafted. [Update details](docs/updates/2026-11-11.md)

## November 10, 2026 — Enigmasaur listing

Hid the Enigmasaur saddle’s durability on the customer order page. [Update details](docs/updates/2026-11-10.md)

## November 9, 2026 — analytics search

Added search to Material Analytics and Item Analytics. [Update details](docs/updates/2026-11-09.md)

## November 8, 2026 — material pricing

Removed the Umbra saddle surcharge after confirming the 124 armor blueprint. Base price went from 45 to 25 Tek. Added the Mastercraft Enigmasaur saddle at 45 Tek, including a 20 Tek surcharge.

Removed the 1,000 Tek per-dedi surcharge from standard material rates and recalculated shop prices. Deployment pending verification. [Rates and selling-price examples](docs/updates/2026-11-08.md)

## November 7, 2026 — confirmed published

[Full change details, material recipes and selling-price comparison](docs/updates/2026-11-07.md)

- #446: saddle Blueprint Library stats; seven saddle recipe updates and five Hazmat recipe reviews. Customer price changes documented in the full entry.
- #447: mutually exclusive Starfall discounts, applied to the overall order total.
- #448: 26 equipment blueprint stat records and Gas Mask recipe; Gas Mask selling price remains 15 Tek.
- #449: additional Material and Item Analytics time filters.
- #450: processing checklist / overall packing correlation with customer-specific shared-item controls.
- #451: account management shortcuts, Activity / Access filters and grouped order edits.
- #452: access history grouped by account.

These deployment numbers refer to GitHub Pages workflows in this repository. Backend changes require separate verification; a Pages build alone does not prove a server change is live.

## Reference maintenance

The current readable catalog snapshot is [docs/CATALOG-REFERENCE.md](docs/CATALOG-REFERENCE.md). Consult [BLACKSMITH-CONTEXT.md](BLACKSMITH-CONTEXT.md) before answering pricing or update questions.

## November 7, 2026 — obsolete crafting snapshot cleanup

Stopped creating `previousCraftingItems`; remove this unused legacy snapshot from active settings when crafting totals refresh successfully, then persist through normal cloud sync. Historical backups remain intact. Shared context now explicitly distinguishes obsolete snapshots and derived crafting totals from actual inventory. Cleanup of a particular device/cloud copy requires that updated client to refresh and save successfully.

## November 9, 2026 — order prepayment

Added pickup room reservations and pickup or delivery prepayment messages in Edit order. [Prepayment details](docs/updates/2026-11-09.md)

Added an Outside Orders filter with copyable pickup instructions for occupied locations. [Pickup instructions](docs/updates/2026-11-09.md#pickup-locations-outside-orders)

Edit order shows fulfillment PIN and Instructions only at Complete.

Moved prepayment into the order options and show one PIN at a time.

Pickup prepayment fills the payment dedi label and suggested PIN when a room is chosen, then shows the message.
