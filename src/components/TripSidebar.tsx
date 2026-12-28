import { useState, useCallback, type FC } from "react"
import { Flame, Scale } from "lucide-react"
import type { Owner } from "../types/public"
import type { Trip } from "../types/trip"
import type { UserInfo } from "../types/user"
import type { Pack, PackItem } from "../types/pack"
import type { Unit } from "../types/item"
import { DISTANCE_LABEL } from "../types/consts"
import { formatDateRange } from "../utils/dates"
import { computePackWeights } from "../utils/packWeight"
import { ownerName, profilePath } from "../utils/publicPages"
import {
  displayDistance,
  displayElevation,
  displayTemperature,
} from "../utils/tripUnits"
import { Avatar } from "./Avatar"
import { WeightBreakdownDialog } from "./WeightBreakdownDialog"

const TERRAIN_OPTIONS = [
  { value: "paved", label: "Paved" },
  { value: "gravel", label: "Gravel / Dirt" },
  { value: "rugged", label: "Rugged / Rocky" },
  { value: "sand", label: "Sand" },
  { value: "swamp", label: "Swamp / Marsh" },
]

const PACE_OPTIONS = [
  { value: "easy", label: "Easy" },
  { value: "moderate", label: "Moderate" },
  { value: "fast", label: "Fast" },
]

const TEMP_CATEGORY_OPTIONS = [
  { value: "cold", label: "Cold" },
  { value: "moderate", label: "Moderate" },
  { value: "hot", label: "Hot" },
]

function labelFor(
  value: string | undefined,
  options: { value: string; label: string }[]
) {
  if (!value) return null
  return options.find((o) => o.value === value)?.label ?? value
}

function computeAggregateSummary(items: PackItem[], aggregateUnit: Unit) {
  return computePackWeights(items, aggregateUnit)
}

interface Props {
  trip: Trip
  user: UserInfo
  /** Linked to their profile. Only for public lists; others have no profile. */
  owner?: Owner
  packs: Pack[] | null
  aggregateUnit: Unit
}

export const TripSidebar: FC<Props> = ({
  trip,
  user,
  owner,
  packs,
  aggregateUnit,
}) => {
  // Public lists go by their title everywhere: on the profile, in search
  // results and in their address.
  const [heading, subheading] =
    owner || !trip.location
      ? [trip.title, trip.location]
      : [trip.location, trip.title]
  const elevationLabel = user.unit_distance === "MI" ? "ft" : "m"

  // Stored values are canonical metric (km, m, °C); convert to the owner's
  // display units so this matches the editor rather than mislabeling raw metric.
  const tempMin =
    trip.temp_min != null ? displayTemperature(trip.temp_min, user) : "—"
  const tempMax =
    trip.temp_max != null ? displayTemperature(trip.temp_max, user) : "—"

  const detailRows = [
    { label: "Location", value: trip.location || null },
    {
      label: "Dates",
      value: formatDateRange(trip.start_date, trip.end_date),
    },
    {
      label: "Distance",
      value: trip.distance
        ? `${displayDistance(trip.distance, user)} ${DISTANCE_LABEL[user.unit_distance]}`
        : null,
    },
    {
      label: "Elevation",
      value: trip.daily_elevation_gain
        ? `${displayElevation(trip.daily_elevation_gain, user)} ${elevationLabel}/day`
        : null,
    },
    {
      label: "Temperature",
      value:
        trip.temp_min != null || trip.temp_max != null
          ? `${tempMin}°${user.unit_temperature} – ${tempMax}°${user.unit_temperature}`
          : null,
    },
    { label: "Terrain", value: labelFor(trip.terrain, TERRAIN_OPTIONS) },
    { label: "Pace", value: labelFor(trip.pace, PACE_OPTIONS) },
    {
      label: "Conditions",
      value: labelFor(trip.temp_category, TEMP_CATEGORY_OPTIONS),
    },
  ].filter(
    (r): r is { label: string; value: string } => r.value != null
  )

  const allItems = packs?.flatMap((p) => p.items) ?? []
  const totals =
    allItems.length > 0
      ? computeAggregateSummary(allItems, aggregateUnit)
      : null
  const fmt = (v: number) => `${v.toFixed(2)} ${aggregateUnit}`

  return (
    <div className="flex flex-col h-full">
      <div className="px-5 pt-5 pb-4 border-b border-border">
        <h1 className="text-lg font-semibold">
          {heading}
        </h1>
        {subheading && subheading !== heading && (
          <p className="text-xs text-label mt-0.5">{subheading}</p>
        )}
        {owner && (
          <a
            href={profilePath(owner.username)}
            className="mt-3 flex items-center gap-2 text-sm text-softwhite hover:text-white no-underline"
          >
            <Avatar owner={owner} size={28} />
            <span className="truncate">{ownerName(owner)}</span>
          </a>
        )}
        {trip.notes && <NotesField text={trip.notes} />}
      </div>

      {/* With a single pack these totals repeat the pack's own summary tiles
          directly below on phones, so show them there only for multi-pack
          trips. The desktop sidebar always has them. */}
      {totals && (
        <div
          className={`px-5 py-4 border-b border-border ${
            (packs?.length ?? 0) > 1 ? "" : "hidden lg:block"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold inline-flex items-center gap-1.5">
              <Scale size={14} className="text-primary" />
              Total Weight
            </h3>
            <WeightBreakdownDialog
              items={allItems}
              aggregateUnit={aggregateUnit}
            />
          </div>
          <div className="text-xs rounded-lg border border-border overflow-hidden">
            <div className="px-3 py-1.5 space-y-0.5">
              <div className="flex justify-between py-0.5">
                <p className="text-label">Base</p>
                <p className="text-softwhite">{fmt(totals.base)}</p>
              </div>
              <div className="flex justify-between py-0.5">
                <p className="text-label">Worn</p>
                <p className="text-softwhite">{fmt(totals.worn)}</p>
              </div>
              <div className="flex justify-between py-0.5">
                <p className="text-label">Consumable</p>
                <p className="text-softwhite">{fmt(totals.consumable)}</p>
              </div>
              <div className="flex justify-between py-0.5 border-t border-border mt-1 pt-1">
                <p className="font-semibold">Total</p>
                <p className="font-semibold text-primary">
                  {fmt(totals.total)}
                </p>
              </div>
            </div>
          </div>
          {totals.totalCalories > 0 && (
            <div className="flex items-center gap-1.5 mt-3 text-xs">
              <Flame size={13} className="text-accent-orange" />
              <span className="text-label">Calories</span>
              <span className="text-accent-orange font-bold">
                {totals.totalCalories.toLocaleString()} kcal
              </span>
            </div>
          )}
        </div>
      )}

      {/* Two columns on phones so the trip facts don't push the gear list a
          full screen down; single column in the desktop sidebar. */}
      {detailRows.length > 0 && (
        <div className="px-5 py-4 border-b border-border grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-1">
          {detailRows.map(({ label, value }) => (
            <div
              key={label}
              className={label === "Location" ? "col-span-2 lg:col-span-1" : ""}
            >
              <p className="text-label text-xs">{label}</p>
              <p className="text-softwhite text-sm font-medium">{value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function NotesField({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false)
  const [clamped, setClamped] = useState(false)

  const measuredRef = useCallback((node: HTMLParagraphElement | null) => {
    if (node) setClamped(node.scrollHeight > node.clientHeight)
  }, [])

  return (
    <div className="mt-2">
      <p
        ref={measuredRef}
        className={`text-xs text-label ${expanded ? "" : "line-clamp-3"}`}
      >
        {text}
      </p>
      {(clamped || expanded) && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="text-xs text-primary hover:underline mt-0.5 cursor-pointer"
        >
          {expanded ? "read less..." : "read more..."}
        </button>
      )}
    </div>
  )
}
