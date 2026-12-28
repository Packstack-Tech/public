import type { ListCard, Owner, PublicList, PublicProfile } from "../types/public"
import { computePackWeights } from "./packWeight"
import { displayDistance } from "./tripUnits"
import { convertWeight } from "./weight"

export const SITE_URL = "https://www.packstack.io"

export const profilePath = (username: string) =>
  `/@${encodeURIComponent(username)}`

export const ownerName = (owner: Owner) =>
  owner.display_name || `@${owner.username}`

/** The id is the last number in "wind-river-123"; the rest is for people. */
export const listIdFromPath = (path = "") => path.match(/(?:^|-)(\d{1,10})$/)?.[1]

type Units = Pick<PublicProfile["user"], "unit_distance" | "unit_weight">

export const formatGrams = (grams: number, { unit_weight }: Units) => {
  const unit = unit_weight === "IMPERIAL" ? "lb" : "kg"
  return `${convertWeight(grams, "g", unit).weight.toFixed(2)} ${unit}`
}

export const plural = (count: number, noun: string) =>
  `${count} ${noun}${count === 1 ? "" : "s"}`

/** "24 items", "9.41 lb base", "38 mi" */
export function cardFacts(
  card: Pick<ListCard, "item_count" | "base_weight_g" | "distance">,
  user: Units
) {
  return [
    plural(card.item_count, "item"),
    card.base_weight_g ? `${formatGrams(card.base_weight_g, user)} base` : null,
    card.distance
      ? `${displayDistance(card.distance, user)} ${user.unit_distance === "MI" ? "mi" : "km"}`
      : null,
  ].filter((fact) => fact !== null)
}

export function listFacts({ trip, packs, user }: PublicList) {
  return cardFacts(
    {
      distance: trip.distance ?? null,
      item_count: packs.reduce((sum, pack) => sum + pack.items.length, 0),
      // Several packs are usually several people, or alternatives.
      base_weight_g:
        packs.length === 1 ? computePackWeights(packs[0].items, "g").base : null,
    },
    user
  )
}
