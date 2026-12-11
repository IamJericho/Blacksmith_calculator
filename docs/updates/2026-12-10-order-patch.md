# Save changes across shared operational data

The signed-in order desk sends changed records and settings when the Worker advertises data patch support. This covers active orders, order history, blueprint edits and custom blueprints, room occupancy and settings, material inventory, restock thresholds, and other shared preferences. The Worker compares the submitted original values to the current cloud data and commits the entire batch with GitHub’s revision check. Independent changes can coexist, and conflicting changes leave the cloud copy intact.

Explicit backup restores, initial setup, exceptionally large edits, and older Workers still use full snapshots. Offline edits remain blocked. The Worker still stores a single GitHub snapshot internally. This change reduces routine browser traffic without migrating historical data.

Pending Worker and Pages publication.
