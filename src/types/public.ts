import type { Pack } from "./pack"
import type { Trip } from "./trip"
import type { UserInfo } from "./user"

/** Who made a public list. Their profile is live as long as the list is. */
export type Owner = {
  username: string
  display_name: string | null
  avatar_url: string | null
  avatar_url_thumb: string | null
}

export type PublicList = {
  trip: Trip
  user: UserInfo & Owner
  packs: Pack[]
  /** The last part of its address: /lists/{list_path} */
  list_path: string
  indexable: boolean
}

export type ListCard = {
  id: number
  title: string
  location: string | null
  start_date: string | null
  end_date: string | null
  distance: number | null
  list_path: string
  item_count: number
  base_weight_g: number | null
}

export type PublicProfile = {
  user: Owner & {
    bio: string | null
    personal_url: string | null
    instagram_url: string | null
    youtube_url: string | null
    twitter_url: string | null
    facebook_url: string | null
    snap_url: string | null
    unit_distance: UserInfo["unit_distance"]
    unit_weight: UserInfo["unit_weight"]
  }
  trips: ListCard[]
  indexable: boolean
}
