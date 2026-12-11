# Save changed active orders

The signed-in order desk uses a smaller save request when the Worker advertises order patch support and only active orders or room occupancy changed. The Worker checks the previous value of each changed order and the occupancy list if included, and stores the combined change using GitHub’s revision check. If independent cloud changes were made in the meantime, the device retrieves the resulting cloud copy. Settings, history, blueprint changes, and some combined updates continue to use the full snapshot. Offline edits remain blocked.

Pending Worker and Pages publication.
