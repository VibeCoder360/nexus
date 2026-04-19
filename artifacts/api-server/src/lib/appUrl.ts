/**
 * Returns the canonical app base URL (no trailing slash).
 * Prefers explicit APP_URL, then Replit deployment / dev domain envs.
 * Never derived from request headers.
 */
export function getAppBaseUrl(): string {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");

  const deployment = process.env.REPLIT_DEPLOYMENT_DOMAIN;
  if (deployment) return `https://${deployment}`;

  const dev = process.env.REPLIT_DEV_DOMAIN;
  if (dev) return `https://${dev}`;

  return "http://localhost";
}
