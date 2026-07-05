/**
 * Builds the "watch live" outbound link shown on live matches.
 *
 * The exact URL scheme of the configured site could not be verified from this
 * environment (the domain is blocked by the sandbox's network policy), so the
 * path defaults to the site's homepage. If you know the real per-match path
 * format, set STREAM_MATCH_PATH_TEMPLATE with {home}, {away} and {slug}
 * placeholders, e.g. "/match/{slug}" or "/live/{home}-vs-{away}".
 */
const DEFAULT_BASE_URL = "https://en12.sportplus.live";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function watchLiveUrl(homeTeam: string, awayTeam: string): string {
  const base = (process.env.STREAM_BASE_URL ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
  const template = process.env.STREAM_MATCH_PATH_TEMPLATE ?? "";

  if (!template) return base;

  const path = template
    .replace("{slug}", `${slugify(homeTeam)}-vs-${slugify(awayTeam)}`)
    .replace("{home}", slugify(homeTeam))
    .replace("{away}", slugify(awayTeam));

  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
