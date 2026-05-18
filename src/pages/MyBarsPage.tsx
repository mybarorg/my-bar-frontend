import {
  PageHeader,
  PageHeaderHeading,
  PageHeaderDescription,
} from "@/components/page-header"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"
import { useNavigate } from "react-router-dom"
import { useEffect, useState } from "react"
import { apiService } from "@/services/api"
import type { BarResDto } from "@/api/models/BarResDto"
import { Loader2, MapPin, Store, ArrowRight } from "lucide-react"
import { motion } from "framer-motion"

export default function MyBarsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [bars, setBars] = useState<BarResDto[]>([])

  useEffect(() => {
    loadBars()
  }, [])

  const loadBars = async () => {
    try {
      const response = await apiService.bars.barControllerGetCurrentBarV1({
        limit: 100,
      })
      setBars((response.data as unknown as BarResDto[]) || [])
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <PageHeader className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <PageHeaderHeading className="text-3xl md:text-4xl font-bold">
                Mes Établissements
              </PageHeaderHeading>
              <PageHeaderDescription className="text-lg mt-2 text-muted-foreground">
                Gérez vos bars, vos cartes et vos équipes.
              </PageHeaderDescription>
            </div>
          </div>
        </PageHeader>

        {loading ? (
          <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-muted-foreground animate-pulse">
              Chargement de vos établissements...
            </p>
          </div>
        ) : bars.length > 0 ? (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {bars.map(bar => {
              const member = user?.barMembers?.find(m => m.barId === bar.id)
              const roleName = member?.role?.name

              return (
                <motion.div key={bar.id} variants={item}>
                  <Card
                    className="group overflow-hidden border-border/40 shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer h-full flex flex-col"
                    onClick={() => navigate(`/my-bars/${bar.id}/manage`)}
                  >
                    {/* Image Section */}
                    <div className="relative h-48 w-full overflow-hidden bg-muted">
                      {bar.favoritePicture ? (
                        <img
                          src={bar.favoritePicture}
                          alt={bar.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-muted/50">
                          <Store className="h-12 w-12 text-muted-foreground/30" />
                        </div>
                      )}

                      {/* Role Badge Overlay */}
                      {roleName && (
                        <div className="absolute top-3 right-3">
                          <Badge
                            variant="secondary"
                            className="bg-background/90 backdrop-blur shadow-sm border font-medium px-3 py-1"
                          >
                            {roleName}
                          </Badge>
                        </div>
                      )}
                    </div>

                    {/* Content Section */}
                    <CardContent className="flex-1 p-5 space-y-3">
                      <div className="space-y-1">
                        <h3 className="font-bold text-xl leading-tight group-hover:text-primary transition-colors">
                          {bar.name}
                        </h3>
                        {(bar.address || bar.city) && (
                          <div className="flex items-start gap-2 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                            <span className="line-clamp-2">
                              {[bar.address, bar.city]
                                .filter(Boolean)
                                .join(", ")}
                            </span>
                          </div>
                        )}
                      </div>
                    </CardContent>

                    {/* Footer / Action */}
                    <CardFooter className="p-5 pt-0 mt-auto">
                      <Button
                        variant="ghost"
                        className="w-full group-hover:bg-primary/5 hover:text-primary justify-between"
                      >
                        Gérer l'établissement
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              )
            })}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center h-[50vh] text-center space-y-6 max-w-md mx-auto"
          >
            <div className="h-24 w-24 bg-primary/10 rounded-full flex items-center justify-center">
              <Store className="h-12 w-12 text-primary" />
            </div>
            <div className="space-y-2">
              <h3 className="font-bold text-2xl">Aucun établissement</h3>
              <p className="text-muted-foreground">
                Vous n'avez pas encore d'établissement associé à votre compte.
                Contactez un administrateur ou créez votre premier bar.
              </p>
            </div>
            {/* If there was a create flow, we'd add the button here */}
          </motion.div>
        )}
      </div>
    </div>
  )
}
