// The 1200x630 picture shown when a list or profile is shared. satori lays it
// out and turns the text into shapes; sharp makes that a PNG.
import satori from "satori"
import sharp from "sharp"
import outfit from "@fontsource/outfit/files/outfit-latin-400-normal.woff?inline"
import outfitBold from "@fontsource/outfit/files/outfit-latin-700-normal.woff?inline"
import outfitBoldExt from "@fontsource/outfit/files/outfit-latin-ext-700-normal.woff?inline"
import logo from "../../public/packstack_logo_white.png?inline"
import { SHARED_CACHE } from "./api"

type Node = { type: string; props: Record<string, unknown> }

const el = (type: string, style: object, children?: unknown, props: object = {}): Node => ({
  type,
  props: { style: { display: "flex", ...style }, children, ...props },
})

const decode = (dataUrl: string) => Buffer.from(dataUrl.split(",")[1], "base64")

const fonts = [
  { name: "Outfit", data: decode(outfit), weight: 400 as const },
  { name: "Outfit", data: decode(outfitBold), weight: 700 as const },
  { name: "Outfit Ext", data: decode(outfitBoldExt), weight: 700 as const },
]

/** satori can't read WebP. A missing photo must not cost us the picture. */
async function photo(url: string) {
  try {
    const resp = await fetch(url, { signal: AbortSignal.timeout(3000) })
    if (!resp.ok) return null
    const png = await sharp(Buffer.from(await resp.arrayBuffer())).resize(160, 160).png().toBuffer()
    return `data:image/png;base64,${png.toString("base64")}`
  } catch {
    return null
  }
}

const clip = (text: string, max: number) => {
  const chars = [...text]
  return chars.length > max ? `${chars.slice(0, max - 1).join("").trimEnd()}…` : text
}

interface Preview {
  title: string
  subtitle?: string | null
  facts: string[]
  avatarUrl?: string | null
}

export async function previewImage({ title, subtitle, facts, avatarUrl }: Preview) {
  const avatar = avatarUrl ? await photo(avatarUrl) : null
  const heading = clip(title, 70)

  const svg = await satori(
    el(
      "div",
      {
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "rgb(19 22 24)",
        color: "rgb(247 248 248)",
        fontFamily: "Outfit, Outfit Ext",
      },
      [
        el("img", { width: 240 }, undefined, { src: logo, width: 240 }),
        el("div", { alignItems: "center", gap: 40 }, [
          ...(avatar
            ? [el("img", { borderRadius: 80 }, undefined, { src: avatar, width: 160, height: 160 })]
            : []),
          el("div", { flexDirection: "column", flex: 1 }, [
            el("div", { fontSize: heading.length > 36 ? 60 : 76, fontWeight: 700, lineHeight: 1.1, wordBreak: "break-word" }, heading),
            ...(subtitle
              ? [el("div", { fontSize: 34, marginTop: 16, color: "rgb(163 165 166)" }, clip(subtitle, 60))]
              : []),
          ]),
        ]),
        el("div", { fontSize: 32, color: "rgb(135 178 187)" }, facts.join("  ·  ")),
      ]
    ) as Parameters<typeof satori>[0],
    { width: 1200, height: 630, fonts }
  )

  const png = await sharp(Buffer.from(svg)).png().toBuffer()
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png", "Cache-Control": SHARED_CACHE },
  })
}
