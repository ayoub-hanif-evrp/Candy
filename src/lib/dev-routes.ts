/**
 * Development lab routes are gated. Production builds hide them unless an
 * explicit test-only flag is set for local Playwright against `next start`.
 */
export function isDevLabEnabled(): boolean {
  if (process.env.NODE_ENV !== "production") {
    return true;
  }

  return process.env.CANDY_ENABLE_DEV_LABS === "1";
}
