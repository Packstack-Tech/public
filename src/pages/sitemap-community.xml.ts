// Profiles and public lists. Everything prerendered is in sitemap-index.xml.
import type { APIRoute } from "astro"
import { fetchApi, SHARED_CACHE } from "../utils/api"
import { profilePath, SITE_URL } from "../utils/publicPages"

type Sitemap = { profiles: string[]; lists: string[] }

export const GET: APIRoute = async () => {
  const { data } = await fetchApi<Sitemap>("/public/sitemap")
  // An error, not an empty sitemap, which would say the pages are gone.
  if (!data) return new Response("Temporarily unavailable", { status: 502 })

  const urls = [
    ...data.profiles.map(profilePath),
    ...data.lists.map((path) => `/lists/${path}`),
  ].map((path) => `<url><loc>${SITE_URL}${path.replace(/&/g, "&amp;").replace(/'/g, "&apos;")}</loc></url>`)

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": SHARED_CACHE } }
  )
}
