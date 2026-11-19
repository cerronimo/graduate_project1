// Oturum süresi: giriş yapan kullanıcı çıkış yapana kadar açık kalır,
// ama en geç 7 gün sonra otomatik olarak çıkış yaptırılır.
export const LOGIN_AT_COOKIE = "stams_login_at";
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export function isSessionExpired(loginAt: string | undefined) {
  if (!loginAt) return true;
  const started = Number(loginAt);
  if (!Number.isFinite(started)) return true;
  return Date.now() - started > SESSION_MAX_AGE_SECONDS * 1000;
}
