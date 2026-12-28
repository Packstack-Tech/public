import type { APIRoute } from "astro"
import type { PublicProfile } from "../../../types/public"
import { fetchApi } from "../../../utils/api"
import { previewImage } from "../../../utils/previewImage"
import { ownerName, plural } from "../../../utils/publicPages"

export const GET: APIRoute = async ({ params }) => {
  const { data, status } = await fetchApi<PublicProfile>(
    `/public/profile/${encodeURIComponent(params.username ?? "")}`
  )
  if (!data) return new Response(null, { status })

  return previewImage({
    title: ownerName(data.user),
    subtitle: data.user.display_name ? `@${data.user.username}` : null,
    facts: [plural(data.trips.length, "packing list")],
    avatarUrl: data.user.avatar_url,
  })
}
