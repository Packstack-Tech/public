import type { FC } from "react"
import type { Owner } from "../types/public"
import { ownerName } from "../utils/publicPages"

interface Props {
  owner: Owner
  size: number
}

/** Decorative: the name is always next to it. */
export const Avatar: FC<Props> = ({ owner, size }) => {
  const src = size > 64 ? owner.avatar_url : owner.avatar_url_thumb
  const style = { width: size, height: size }

  if (src) {
    return (
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        style={style}
        className="shrink-0 rounded-full object-cover"
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      style={{ ...style, fontSize: size * 0.42 }}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-surface-light font-semibold text-primary"
    >
      {[...ownerName(owner).replace(/^@/, "")][0]?.toUpperCase()}
    </span>
  )
}
