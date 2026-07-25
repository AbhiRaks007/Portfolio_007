export const ADMIN_COOKIE = "portfolio_admin";

export function getAdminPassword() {
  return process.env.ADMIN_PASSWORD ?? "curator-007";
}

export function hasAdminCookie(cookieHeader: string | null) {
  return Boolean(cookieHeader?.split(";").some((entry) => entry.trim() === `${ADMIN_COOKIE}=1`));
}
