import { Link, NavLink, useLocation, useNavigate } from "react-router-dom"
import { mainMenu } from "@/config/menu"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ChevronDown, LogIn, LogOut, Store } from "lucide-react"
import { AppLogo } from "./app-logo"
import { AppSidebar } from "./app-sidebar"
import { Button } from "./ui/button"
import { Avatar, AvatarFallback } from "./ui/avatar"
import { useAuth } from "@/hooks/useAuth"
import { useMemo } from "react"
import { ModeToggle } from "./mode-toggle"

export function AppHeader() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout, isAuthenticated } = useAuth()

  const menuItems = useMemo(() => {
    const items = [...mainMenu]
    if (user?.barMembers?.length) {
      items.splice(-1, 0, {
        title: "Mon Bar",
        url: "/my-bars",
        icon: Store,
      })
    }
    return items
  }, [user?.barMembers])

  return (
    <header className="bg-background sticky top-0 z-50 border-b">
      <div className="w-full ~max-w-7xl mx-auto flex items-center gap-2 h-14 px-4 md:px-8">
        <div className="flex items-center gap-2 md:gap-0">
          <AppSidebar />
          <Link to="/">
            <AppLogo />
          </Link>
        </div>

        <div className="ml-4 flex-1 flex items-center justify-between">
          <div className="flex-1">
            <nav className="hidden md:flex gap-1">
              {menuItems.map(item =>
                item.items && item.items.length > 0 ? (
                  <DropdownMenu key={item.url}>
                    <DropdownMenuTrigger className="focus-visible:outline-none">
                      <NavLink
                        to={item.url}
                        className={({ isActive }) =>
                          cn(
                            "flex items-center gap-2 overflow-hidden rounded-md p-2.5 text-left text-sm outline-none transition-[width,height,padding] hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 active:bg-accent active:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>svg]:size-4",
                            "h-8 text-sm hover:bg-accent hover:text-accent-foreground",
                            isActive
                              ? "text-foreground bg-accent"
                              : "text-foreground/70"
                          )
                        }
                      >
                        {item.icon && <item.icon />}
                        <span className="font-medium">{item.title}</span>
                        <ChevronDown className="!size-3 -ml-1" />
                      </NavLink>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="min-w-56">
                      {item.items.map(subItem => (
                        <DropdownMenuItem key={subItem.url} asChild>
                          <NavLink
                            to={subItem.url}
                            className={cn(
                              "cursor-pointer",
                              subItem.url === location.pathname && "bg-muted"
                            )}
                          >
                            {subItem.title}
                          </NavLink>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <NavLink
                    key={item.url}
                    to={item.url}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-2 overflow-hidden rounded-md p-2.5 text-left text-sm outline-none transition-[width,height,padding] hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 active:bg-accent active:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>svg]:size-4",
                        "h-8 text-sm hover:bg-accent hover:text-accent-foreground",
                        isActive
                          ? "text-foreground bg-accent"
                          : "text-foreground/70"
                      )
                    }
                  >
                    {item.icon && <item.icon />}
                    <span className="font-medium">{item.title}</span>
                  </NavLink>
                )
              )}
            </nav>
          </div>
          <nav className="flex gap-1">
            <ModeToggle />
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-8 w-8 rounded-full cursor-pointer ml-2"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="rounded-lg">
                        {user?.username?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuItem
                    onClick={() => navigate("/profile")}
                    className="cursor-pointer font-normal"
                  >
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user?.username || "Utilisateur"}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        Connecté
                      </p>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Se déconnecter</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                className="relative h-8 cursor-pointer ml-2"
                onClick={() => navigate("/login")}
              >
                <LogIn className="mr-2 h-4 w-4" />
                <span>Se connecter</span>
              </Button>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}
