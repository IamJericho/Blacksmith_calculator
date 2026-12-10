# Require current cloud data before editing

The signed-in order desk checks cloud data on open, reconnect, and return to the foreground, and checks periodically while active. It keeps a local recovery copy before replacing a different cached copy. Changes to operational records are blocked while the browser is offline, while the cloud service is unreachable, or until the latest data check completes.

Changes made in the current online session still use a revision check. If a newer cloud revision conflicts, Cloud saving shows the differences and offers recovery. File restores use the same revision check.

Publication pending.
