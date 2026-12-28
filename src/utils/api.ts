// Read on the server only. Set PACKSTACK_API_URL to run against a local API.
const API_URL =
  import.meta.env.PACKSTACK_API_URL ?? "https://api.packstack.io"

// How long Vercel's edge may repeat a page of someone's content, without ever
// serving a stale copy: an owner can take a trip back at any time. The API's own
// cache adds up to 30 seconds, so a change shows within about a minute.
export const SHARED_CACHE = "public, max-age=0, s-maxage=30"

type Result<T> = { data: T; status: 200 } | { data: null; status: 404 | 502 }

export async function fetchApi<T>(path: string): Promise<Result<T>> {
  try {
    const resp = await fetch(`${API_URL}${path}`)
    if (resp.ok) return { data: await resp.json(), status: 200 }
    return { data: null, status: resp.status === 404 ? 404 : 502 }
  } catch (error) {
    console.error(`GET ${path} failed`, error)
    return { data: null, status: 502 }
  }
}
