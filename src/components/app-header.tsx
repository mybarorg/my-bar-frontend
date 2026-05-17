import { Link, NavLink, useLocation, useNavigate } from "react-router-dom"
import { mainMenu } from "@/config/menu"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ChevronDown, LogIn, LogOut, User } from "lucide-react"
import { AppLogo } from "./app-logo"
import { AppSidebar } from "./app-sidebar"
import { Button } from "./ui/button"
import { Avatar, AvatarFallback } from "./ui/avatar"
import { useAuth } from "@/hooks/useAuth"
import { ModeToggle } from "./mode-toggle"

export function AppHeader() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout, isAuthenticated } = useAuth()

  return (
    <header className="bg-background sticky top-0 z-50 border-b">
      <div className="w-full max-w-7xl mx-auto flex items-center gap-2 h-14 px-4 md:px-8">
        <div className="flex items-center gap-2 md:gap-0 shrink-0">
          <AppSidebar />
          <Link to="/">
            <AppLogo />
          </Link>
        </div>

        <div className="ml-4 flex-1 flex items-center justify-between lg:justify-end gap-4 min-w-0">
          {/* Navigation textuelle : tablette uniquement — sur PC (lg+) on la retire (parcours via la home / URLs / favoris) */}
          <nav className="hidden md:flex lg:hidden flex-1 gap-1 min-w-0 overflow-x-auto">
            {mainMenu.map((item, index) =>
              item.items && item.items.length > 0 ? (
                <DropdownMenu key={index}>
                  <DropdownMenuTrigger className="focus-visible:outline-none">
                    <NavLink
                      key={index}
                      to={item.url}
                      className={({ isActive }) =>
                        cn(
                          "flex items-center gap-2 overflow-hidden rounded-md p-2.5 text-left text-sm outline-none transition-[width,height,padding] hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 active:bg-accent active:text-accent-foreground [&>svg]:size-4",
                          "h-8 text-sm",
                          isActive
                            ? "text-foreground bg-accent"
                            : "text-foreground/70"
                        )
                      }
                    >
                      {item.icon && <item.icon />}
                      <span className="font-medium">{item.title}</span>
                      <ChevronDown className="size-3! -ml-1" />
                    </NavLink>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="min-w-56">
                    {item.items.map((subItem, subIndex) => (
                      <DropdownMenuItem key={subIndex} asChild>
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
                  key={index}
                  to={item.url}
                  end={item.url === "/"}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-2 overflow-hidden rounded-md p-2.5 text-left text-sm outline-none transition-[width,height,padding] hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 active:bg-accent active:text-accent-foreground [&>svg]:size-4",
                      "h-8 text-sm shrink-0",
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

          <nav className="flex items-center gap-1 shrink-0">
            <ModeToggle />
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-9 w-9 rounded-full cursor-pointer"
                    aria-label="Menu compte"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="rounded-lg">
                        {user?.username?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user?.username || "Utilisateur"}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        Connecté
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => navigate("/profile")}
                  >
                    <User className="mr-2 h-4 w-4" />
                    <span>Mon profil</span>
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
                className="relative h-9 cursor-pointer"
                onClick={() => navigate("/login")}
              >
                <LogIn className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Se connecter</span>
              </Button>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}
