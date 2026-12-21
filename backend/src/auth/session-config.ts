/**
 * The configured inactivity expiry for a session, in milliseconds.
 *
 * Read fresh on every call (never cached) so a test can set `SESSION_INACTIVITY_TIMEOUT_SECONDS`
 * to a short value before it starts the app and observe expiry without a long wait.
 */
const DEFAULT_SECONDS = 900;

export function sessionInactivityTimeoutMs(): number {
  const raw = process.env.SESSION_INACTIVITY_TIMEOUT_SECONDS;
  const seconds = raw ? Number(raw) : DEFAULT_SECONDS;
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return DEFAULT_SECONDS * 1000;
  }
  return seconds * 1000;
}
