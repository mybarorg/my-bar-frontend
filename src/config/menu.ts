import {
  Home,
  Search,
  CalendarDays,
  User,
  PlusSquare,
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
    title: "Suggérer un bar",
    url: "/suggest-bar",
    icon: PlusSquare,
  },
  {
    title: "Profil",
    url: "/profile",
    icon: User,
  },
]
