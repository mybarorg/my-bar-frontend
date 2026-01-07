import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    ArrowLeft,
    LayoutDashboard,
    BarChart3,
    Settings,
    Calendar,
    Star,
    Eye,
    Users,
    TrendingUp,
    Clock,
    MapPin,
    Phone,
    Mail,
    Globe
} from "lucide-react"
import bars from "@/mocks/bars_mocks"
import type { Bar } from "@/types/bar"
import type { LightBarMemberResDto } from "@/api/models/LightBarMemberResDto"

export default function BarManagementPage() {
    const { barId } = useParams<{ barId: string }>()
    const navigate = useNavigate()
    const { user } = useAuth()
    const [barMember, setBarMember] = useState<LightBarMemberResDto | null>(null)
    const [bar, setBar] = useState<Bar | null>(null)
    const [activeTab, setActiveTab] = useState("dashboard")

    useEffect(() => {
        if (barId && user?.barMembers) {
            const member = user.barMembers.find(m => m.barId === barId)
            setBarMember(member || null)

            // For now, using mock data - in production, fetch from API
            const foundBar = bars.find(b => b.id.toString() === barId)
            setBar(foundBar || null)
        }
    }, [barId, user])

    if (!barMember || !bar) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="text-center p-8">
                    <h2 className="text-xl font-semibold mb-2">Bar non trouvé</h2>
                    <p className="text-muted-foreground mb-4">Vous n'avez pas accès à ce bar.</p>
                    <Button onClick={() => navigate("/my-bars")}>Retour à mes bars</Button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => navigate("/my-bars")}
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <div className="flex-1">
                            <h1 className="text-2xl font-bold">{bar.name}</h1>
                            <div className="flex items-center gap-2 mt-1">
                                <Badge variant="secondary" className="text-xs">
                                    {barMember.role.name}
                                </Badge>
                                <span className="text-sm text-muted-foreground">{bar.address}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="container mx-auto px-4 py-6">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                    <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid bg-secondary/50">
                        <TabsTrigger value="dashboard" className="gap-2">
                            <LayoutDashboard className="h-4 w-4" />
                            <span className="hidden sm:inline">Dashboard</span>
                        </TabsTrigger>
                        <TabsTrigger value="analytics" className="gap-2">
                            <BarChart3 className="h-4 w-4" />
                            <span className="hidden sm:inline">Analytiques</span>
                        </TabsTrigger>
                        <TabsTrigger value="settings" className="gap-2">
                            <Settings className="h-4 w-4" />
                            <span className="hidden sm:inline">Paramètres</span>
                        </TabsTrigger>
                    </TabsList>

                    {/* Dashboard Tab */}
                    <TabsContent value="dashboard" className="space-y-6">
                        {/* Quick Stats */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <Card className="border-none shadow-md bg-gradient-to-br from-blue-500/10 to-blue-600/10">
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground">Vues</p>
                                            <h3 className="text-2xl font-bold mt-1">1,234</h3>
                                            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                                                <TrendingUp className="h-3 w-3 text-green-500" />
                                                <span className="text-green-500">+12%</span>
                                            </p>
                                        </div>
                                        <Eye className="h-8 w-8 text-blue-500/50" />
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-none shadow-md bg-gradient-to-br from-yellow-500/10 to-yellow-600/10">
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground">Note</p>
                                            <h3 className="text-2xl font-bold mt-1">{bar.rating}</h3>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                {bar.reviews?.length || 0} avis
                                            </p>
                                        </div>
                                        <Star className="h-8 w-8 text-yellow-500/50 fill-yellow-500/50" />
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-none shadow-md bg-gradient-to-br from-purple-500/10 to-purple-600/10">
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground">Visiteurs</p>
                                            <h3 className="text-2xl font-bold mt-1">842</h3>
                                            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                                                <TrendingUp className="h-3 w-3 text-green-500" />
                                                <span className="text-green-500">+8%</span>
                                            </p>
                                        </div>
                                        <Users className="h-8 w-8 text-purple-500/50" />
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-none shadow-md bg-gradient-to-br from-green-500/10 to-green-600/10">
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground">Événements</p>
                                            <h3 className="text-2xl font-bold mt-1">3</h3>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                À venir
                                            </p>
                                        </div>
                                        <Calendar className="h-8 w-8 text-green-500/50" />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Bar Info Overview */}
                        <Card className="border-none shadow-md bg-card/50 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle>Informations du bar</CardTitle>
                                <CardDescription>Vue d'ensemble de votre établissement</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-3">
                                        <div className="flex items-start gap-3">
                                            <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                                            <div>
                                                <p className="text-sm font-medium">Adresse</p>
                                                <p className="text-sm text-muted-foreground">{bar.address}</p>
                                            </div>
                                        </div>
                                        {bar.phone && (
                                            <div className="flex items-start gap-3">
                                                <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                                                <div>
                                                    <p className="text-sm font-medium">Téléphone</p>
                                                    <p className="text-sm text-muted-foreground">{bar.phone}</p>
                                                </div>
                                            </div>
                                        )}
                                        {bar.email && (
                                            <div className="flex items-start gap-3">
                                                <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                                                <div>
                                                    <p className="text-sm font-medium">Email</p>
                                                    <p className="text-sm text-muted-foreground">{bar.email}</p>
                                                </div>
                                            </div>
                                        )}
                                        {bar.website && (
                                            <div className="flex items-start gap-3">
                                                <Globe className="h-5 w-5 text-muted-foreground mt-0.5" />
                                                <div>
                                                    <p className="text-sm font-medium">Site web</p>
                                                    <p className="text-sm text-muted-foreground">{bar.website.replace(/^https?:\/\//, '')}</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex items-start gap-3">
                                            <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                                            <div className="flex-1">
                                                <p className="text-sm font-medium mb-2">Horaires</p>
                                                {bar.hours ? (
                                                    <div className="space-y-1">
                                                        {Object.entries(bar.hours).map(([days, hours]) => (
                                                            <div key={days} className="flex justify-between text-sm text-muted-foreground">
                                                                <span>{days}</span>
                                                                <span>{hours}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <p className="text-sm text-muted-foreground">Non renseigné</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2 pt-4 border-t">
                                    <Button onClick={() => navigate(`/bar/${bar.id}`)} variant="outline" className="flex-1">
                                        Voir la page publique
                                    </Button>
                                    <Button onClick={() => setActiveTab("settings")} className="flex-1">
                                        Modifier les infos
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Recent Reviews */}
                        <Card className="border-none shadow-md bg-card/50 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle>Avis récents</CardTitle>
                                <CardDescription>Les derniers retours de vos clients</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {bar.reviews && bar.reviews.length > 0 ? (
                                    <div className="space-y-4">
                                        {bar.reviews.slice(0, 3).map((review) => (
                                            <div key={review.id} className="flex gap-4 p-4 rounded-lg bg-secondary/30">
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="font-semibold">{review.author}</span>
                                                        <div className="flex items-center gap-1">
                                                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                                            <span className="text-sm font-medium">{review.rating}</span>
                                                        </div>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground italic">"{review.comment}"</p>
                                                    <p className="text-xs text-muted-foreground mt-2">{review.date}</p>
                                                </div>
                                            </div>
                                        ))}
                                        <Button variant="outline" className="w-full" onClick={() => navigate(`/bar/${bar.id}/reviews`)}>
                                            Voir tous les avis
                                        </Button>
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground text-center py-8">Aucun avis pour le moment</p>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Analytics Tab */}
                    <TabsContent value="analytics" className="space-y-6">
                        <Card className="border-none shadow-md bg-card/50 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle>Analytiques détaillées</CardTitle>
                                <CardDescription>Statistiques et performances de votre bar</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center py-12">
                                    <BarChart3 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                                    <h3 className="text-lg font-semibold mb-2">Fonctionnalité à venir</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Les graphiques et statistiques détaillées seront bientôt disponibles
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Settings Tab */}
                    <TabsContent value="settings" className="space-y-6">
                        <Card className="border-none shadow-md bg-card/50 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle>Paramètres du bar</CardTitle>
                                <CardDescription>Gérer les informations de votre établissement</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-center py-12">
                                    <Settings className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                                    <h3 className="text-lg font-semibold mb-2">Fonctionnalité à venir</h3>
                                    <p className="text-sm text-muted-foreground">
                                        L'édition des informations du bar sera bientôt disponible
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}
