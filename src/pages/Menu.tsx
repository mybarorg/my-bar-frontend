import { Menu, User, Settings, LogOut, Bell, HelpCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export default function MenuPage() {
    const menuItems = [
        {
            icon: User,
            title: "Profil",
            description: "Gérer votre profil utilisateur",
            href: "/profile"
        },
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

    return (
        <div className="container mx-auto px-4 py-6 space-y-6">
            <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold">Menu</h1>
                <p className="text-muted-foreground">
                    Gérez vos paramètres et préférences
                </p>
            </div>

            <Card className="bg-primary/5 border-primary/20">
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center">
                        <Menu className="h-5 w-5 mr-2" />
                        Navigation
                    </CardTitle>
                    <CardDescription>
                        Utilisez la barre de navigation en bas pour naviguer entre les sections
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                    <div className="flex items-center space-x-3 text-sm">
                        <div className="w-2 h-2 bg-primary rounded-full"></div>
                        <span><strong>Accueil :</strong> Découvrez les bars et événements</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span><strong>Carte :</strong> Explorez la carte interactive</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span><strong>Menu :</strong> Paramètres et options</span>
                    </div>
                </CardContent>
            </Card>

            <div className="grid gap-4">
                {menuItems.map((item, index) => {
                    const Icon = item.icon
                    return (
                        <Card key={index} className="hover:shadow-md transition-shadow">
                            <CardHeader className="pb-3">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        <Icon className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg">{item.title}</CardTitle>
                                        <CardDescription>{item.description}</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                        </Card>
                    )
                })}
            </div>

            <Separator />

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
                    <Button variant="destructive" className="w-full">
                        <LogOut className="h-4 w-4 mr-2" />
                        Se déconnecter
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}
