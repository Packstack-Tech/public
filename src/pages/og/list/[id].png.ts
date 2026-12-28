import type { APIRoute } from "astro"
import type { PublicList } from "../../../types/public"
import { fetchApi } from "../../../utils/api"
import { previewImage } from "../../../utils/previewImage"
import { listFacts, ownerName } from "../../../utils/publicPages"

export const GET: APIRoute = async ({ params }) => {
  const { data, status } = await fetchApi<PublicList>(
    `/public/list/${encodeURIComponent(params.id ?? "")}`
  )
  if (!data) return new Response(null, { status })

  return previewImage({
    title: data.trip.title,
    subtitle: `Packing list by ${ownerName(data.user)}`,
    facts: listFacts(data),
    avatarUrl: data.user.avatar_url,
  })
}
