import {
  Home,
  Search,
  Beer,
  CalendarDays,
  User,
  LucideIcon,
} from "lucide-react"

type MenuItemType = {
  title: string
  url: string
  external?: string
  icon?: LucideIcon
  items?: MenuItemType[]
}
type MenuType = MenuItemType[]

export const mainMenu: MenuType = [
  {
    title: "Accueil",
    url: "/",
    icon: Home,
  },
  {
    title: "Bars",
    url: "/bars",
    icon: Beer,
  },
  {
    title: "Événements",
    url: "/events",
    icon: CalendarDays,
  },
  {
    title: "Rechercher",
    url: "/search",
    icon: Search,
  },
  {
    title: "Profil",
    url: "/profile",
    icon: User,
  },
]
