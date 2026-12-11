# Save changes across shared operational data

The signed-in order desk sends changed records and settings when the Worker advertises data patch support. This covers active orders, order history, blueprint edits and custom blueprints, room occupancy and settings, material inventory, restock thresholds, and other shared preferences. The Worker compares the submitted original values to the current cloud data and commits the entire batch with GitHub’s revision check. Independent changes can coexist, and conflicting changes leave the cloud copy intact.

Explicit backup restores, initial setup, exceptionally large edits, and older Workers still use full snapshots. Offline edits remain blocked. The Worker still stores a single GitHub snapshot internally. This change reduces routine browser traffic without migrating historical data.

Published December 11, 2026. The Worker was deployed and verified before the website was published.


## Deployment verification — December 11, 2026

- Approved Worker source: `4389f7db39c93535c4f8d36ed58bca862b10a243`.
- Active Worker version: `ca9cfd77-482d-485c-8279-1b2550624445` at 100% traffic.
- Approved website source: `958a846279f23d68825485df48516d7d6eb16585`.
- Worker targeted tests: 64 passed. Website sync tests: 30 passed. Website inline-script CSP hashes validated.
- Worker readiness reports configured; health and public data return HTTP 200. Unauthenticated app data access returns HTTP 401.
- GitHub Pages deployment completed successfully; live index.html and app-sync.js match the approved website source byte-for-byte.
- Verification did not perform authenticated production writes, restore a backup, or rewrite operational records. Patch behavior and conflict cases were exercised with fake data.
