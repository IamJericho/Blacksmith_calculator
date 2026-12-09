# December 8, 2026 — cloud load diagnostics

Cloud load errors identify browser connection failures, service responses with an HTTP status, or a timeout. Failed reads preserve the device data and keep automatic uploading paused. The status helps identify where to investigate the live failure.

Automatic sync retries transient read failures on the next foreground check, when the page becomes visible, or when the browser comes back online. It checks the remote revision before resuming normal sync. Data conflicts, failed manual recovery, and unconfirmed writes still require attention.

Publication is pending.
