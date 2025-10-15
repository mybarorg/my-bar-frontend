import { Settings, LogOut, Bell, HelpCircle, Edit, Mail, Calendar, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/hooks/useAuth"

export default function ProfilePage() {
    const { user, logout } = useAuth()

    const profileItems = [
        {
            icon: Bell,
            title: "Notifications",
            description: "Paramètres de notifications",
            href: "/notifications"
        },
        {
            icon: Settings,
            title: "Paramètres",
            description: "Configuration de l'application",
            href: "/settings"
        },
        {
            icon: HelpCircle,
            title: "Aide",
            description: "Centre d'aide et support",
            href: "/help"
        }
    ]

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
    }

    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase()
    }

    return (
        <div className="container mx-auto px-4 py-6 space-y-6">
            {/* En-tête du profil */}
            <div className="text-center space-y-4">
                <h1 className="text-3xl font-bold">Mon Profil</h1>
                <p className="text-muted-foreground">
                    Gérez vos informations et paramètres
                </p>
            </div>

            {/* Section informations personnelles */}
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                <CardHeader className="pb-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                        <div className="flex items-center space-x-4 w-full sm:w-auto">
                            <Avatar className="h-20 w-20 flex-shrink-0">
                                <AvatarImage src={user?.image} alt={user?.username} />
                                <AvatarFallback className="text-lg font-semibold">
                                    {user?.username ? getInitials(user.username) : "U"}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                                <div className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 mb-2">
                                    <h2 className="text-2xl font-bold truncate">{user?.username || "Utilisateur"}</h2>
                                    <Badge variant="secondary" className="text-xs w-fit">
                                        Membre
                                    </Badge>
                                </div>
                                <div className="flex items-center space-x-1 text-muted-foreground">
                                    <Mail className="h-4 w-4 flex-shrink-0" />
                                    <span className="text-sm truncate">{user?.email || "email@example.com"}</span>
                                </div>
                            </div>
                        </div>
                        <Button variant="outline" size="sm" className="w-full sm:w-auto flex-shrink-0">
                            <Edit className="h-4 w-4 mr-2" />
                            Modifier
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-3">
                    {user?.bio && (
                        <div className="bg-white/50 rounded-lg p-3">
                            <p className="text-sm text-muted-foreground mb-1">À propos</p>
                            <p className="text-sm">{user.bio}</p>
                        </div>
                    )}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-muted-foreground">Membre depuis</p>
                                <p className="font-medium">
                                    {user?.createdAt ? formatDate(user.createdAt) : "N/A"}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-muted-foreground">Localisation</p>
                                <p className="font-medium">Non renseignée</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Section paramètres et options */}
            <div className="space-y-4">
                <h3 className="text-xl font-semibold">Paramètres</h3>
                <div className="grid gap-4">
                    {profileItems.map((item, index) => {
                        const Icon = item.icon
                        return (
                            <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
                                <CardHeader className="pb-3">
                                    <div className="flex items-center space-x-3">
                                        <div className="p-2 bg-primary/10 rounded-lg">
                                            <Icon className="h-5 w-5 text-primary" />
                                        </div>
                                        <div className="flex-1">
                                            <CardTitle className="text-lg">{item.title}</CardTitle>
                                            <CardDescription>{item.description}</CardDescription>
                                        </div>
                                    </div>
                                </CardHeader>
                            </Card>
                        )
                    })}
                </div>
            </div>

            <Separator />

            {/* Section déconnexion */}
            <Card className="border-destructive/20">
                <CardHeader className="pb-3">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-destructive/10 rounded-lg">
                            <LogOut className="h-5 w-5 text-destructive" />
                        </div>
                        <div>
                            <CardTitle className="text-lg text-destructive">Déconnexion</CardTitle>
                            <CardDescription>Se déconnecter de votre compte</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Button
                        variant="destructive"
                        className="w-full"
                        onClick={logout}
                    >
                        <LogOut className="h-4 w-4 mr-2" />
                        Se déconnecter
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}
