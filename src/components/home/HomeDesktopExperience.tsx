import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import type { BarResDto } from "@/api/models/BarResDto"
import type { EventResDto } from "@/api/models/EventResDto"
import type { UserResDto } from "@/api/models/UserResDto"
import type { CityData } from "@/components/CitySelector"
import { CategorySection } from "@/components/home/CategorySection"
import { QRCodeSection } from "@/components/home/QRCodeSection"
import { Search } from "@/components/Search"
import { CitySelector } from "@/components/CitySelector"
import { Preferences } from "@capacitor/preferences"
import {
  ArrowRight,
  Beer,
  Calendar,
  Compass,
  MapPin,
  Sparkles,
  Store,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarCard } from "@/components/BarCard"
import { EventApiCard } from "@/components/events/EventApiCard"

export type HomeFeedsState = {
  all: { bars: BarResDto[]; loading: boolean }
  near: { bars: BarResDto[]; loading: boolean }
  liked: { bars: BarResDto[]; loading: boolean }
  recommended: { bars: BarResDto[]; loading: boolean }
  events: { events: EventResDto[]; loading: boolean }
}

export type HomeDesktopExperienceProps = {
  navigate: (path: string) => void
  permissionStatus: string
  selectedCity: CityData | null
  setSelectedCity: (c: CityData | null) => void
  isAuthenticated: boolean
  user: UserResDto | null
  feeds: HomeFeedsState
}

function pickFeaturedBar(
  near: BarResDto[],
  recommended: BarResDto[],
  all: BarResDto[]
): BarResDto | null {
  if (near.length) return near[0]
  if (recommended.length) return recommended[0]
  if (all.length) return all[0]
  return null
}

function SectionTitle({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string
  title: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div className="space-y-1">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          {title}
        </h2>
      </div>
      {action}
    </div>
  )
}

export function HomeDesktopExperience({
  navigate,
  permissionStatus,
  selectedCity,
  setSelectedCity,
  isAuthenticated,
  user,
  feeds,
}: HomeDesktopExperienceProps) {
  const featured = pickFeaturedBar(
    feeds.near.bars,
    feeds.recommended.bars,
    feeds.all.bars
  )

  const nearTitle = selectedCity
    ? `Bars à ${selectedCity.name}`
    : "Bars à proximité"

  const geoDenied =
    permissionStatus === "denied" && !selectedCity ? (
      <Card className="border-dashed bg-muted/30">
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center gap-2 font-semibold">
            <MapPin className="h-5 w-5 text-primary" />
            Activez la géolocalisation ou choisissez une ville
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Pour des suggestions pertinentes sur carte et listes « à proximité
            », indiquez où vous sortez ce soir.
          </p>
          <CitySelector
            onCitySelected={async city => {
              await Preferences.set({
                key: "city_fallback",
                value: JSON.stringify(city),
              })
              setSelectedCity(city)
              window.location.reload()
            }}
          />
        </CardContent>
      </Card>
    ) : null

  const cityCard = selectedCity ? (
    <Card>
      <CardContent className="p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="h-5 w-5 text-primary shrink-0" />
          <span className="font-medium truncate">
            Autour de {selectedCity.name}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="shrink-0"
          onClick={async () => {
            await Preferences.remove({ key: "city_fallback" })
            setSelectedCity(null)
            window.location.reload()
          }}
        >
          Changer
        </Button>
      </CardContent>
    </Card>
  ) : null

  const shortcutLinks = [
    {
      href: "/map",
      icon: Compass,
      label: "Carte interactive",
      hint: "Bars autour de vous",
    },
    {
      href: "/events",
      icon: Calendar,
      label: "Agenda des soirées",
      hint: "Filtrer par date et ville",
    },
    {
      href: "/bars",
      icon: Beer,
      label: "Explorer les bars",
      hint: "Liste complète & filtres",
    },
    ...(isAuthenticated && user?.barMembers && user.barMembers.length > 0
      ? [
          {
            href: "/my-bars",
            icon: Store,
            label: "Espace pro",
            hint: "Mon établissement",
          },
        ]
      : []),
  ]

  return (
    <div className="w-full pb-16 pt-2 md:pt-4">
      {/* Hero — pensé bureau : message + recherche + CTAs, pas un simple élargissement mobile */}
      <section className="relative mb-12 overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-primary/[0.08] via-background to-background px-8 py-10 shadow-sm ring-1 ring-black/[0.03] dark:ring-white/[0.06] lg:px-12 lg:py-14">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/[0.12] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-chart-2/[0.15] blur-3xl" />

        <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,1fr)] lg:items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/80 px-3 py-1 text-xs font-medium text-primary backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Sortir près de chez vous
            </div>
            <h1 className="text-balance text-4xl font-bold tracking-tight xl:text-5xl">
              Une entrée claire dans les bars et événements qui vous entourent
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
              Parcourez la carte, préparez votre soirée et retrouvez vos favoris
              — interface pensée pour la souris et un écran large.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" onClick={() => navigate("/map")}>
                <Compass className="mr-2 h-5 w-5" />
                Ouvrir la carte
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate("/events")}
              >
                <Calendar className="mr-2 h-5 w-5" />
                Voir les événements
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={() => navigate("/bars")}
              >
                <Beer className="mr-2 h-5 w-5" />
                Liste des bars
              </Button>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-border/70 bg-card/90 p-5 shadow-md backdrop-blur-sm lg:p-6">
            <p className="text-sm font-medium text-muted-foreground">
              Recherche instantanée
            </p>
            <Search
              placeholder="Nom de bar, ville, ambiance…"
              className="shadow-none"
              readOnly
              onClick={() => navigate("/search")}
            />
            <p className="text-xs text-muted-foreground">
              Astuce : utilisez les raccourcis à droite pour les parcours les
              plus courants.
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-16">
        <div className="min-w-0 space-y-16 lg:space-y-20">
          {/* Mise en avant : une seule grande proposition visuelle */}
          {featured ? (
            <section>
              <SectionTitle
                eyebrow="À la une"
                title="Notre coup de projecteur"
                action={
                  <Button variant="ghost" asChild>
                    <Link to={`/bar/${featured.id}`}>
                      Fiche complète
                      <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </Button>
                }
              />
              <Card className="overflow-hidden border-border/80 shadow-lg transition-shadow hover:shadow-xl">
                <div className="grid md:grid-cols-2">
                  <button
                    type="button"
                    className="relative aspect-[16/11] bg-muted text-left outline-none focus-visible:ring-2 focus-visible:ring-ring md:aspect-auto md:min-h-[300px]"
                    onClick={() => navigate(`/bar/${featured.id}`)}
                  >
                    {featured.favoritePicture ? (
                      <img
                        src={featured.favoritePicture}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-muted">
                        <Beer className="h-16 w-16 text-muted-foreground/30" />
                      </div>
                    )}
                  </button>
                  <CardContent className="flex flex-col justify-center gap-4 p-8 lg:p-10">
                    <h3 className="text-2xl font-bold leading-tight xl:text-3xl">
                      {featured.name}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      Découvrez la fiche : horaires, avis, carte et événements
                      associés.
                    </p>
                    <div className="flex flex-wrap gap-3 pt-2">
                      <Button onClick={() => navigate(`/bar/${featured.id}`)}>
                        Voir ce bar
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => navigate("/map")}
                      >
                        Sur la carte
                      </Button>
                    </div>
                  </CardContent>
                </div>
              </Card>
            </section>
          ) : null}

          <section>
            <SectionTitle eyebrow="Ambiances" title="Explorer par envie" />
            <CategorySection layout="desktop" />
          </section>

          {permissionStatus === "granted" &&
          (feeds.near.loading || feeds.near.bars.length > 0) ? (
            <section>
              <SectionTitle
                eyebrow="Local"
                title={nearTitle}
                action={
                  <Button variant="outline" onClick={() => navigate("/map")}>
                    Carte plein écran
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                }
              />
              {feeds.near.loading ? (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {[1, 2, 3].map(i => (
                    <div
                      key={i}
                      className="h-[340px] animate-pulse rounded-xl bg-muted/40"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {feeds.near.bars.map(bar => (
                    <BarCard
                      key={bar.id}
                      bar={bar}
                      onClick={() => navigate(`/bar/${bar.id}`)}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : null}

          <section>
            <SectionTitle
              eyebrow="Répertoire"
              title="Bars du moment"
              action={
                <Button variant="ghost" onClick={() => navigate("/bars")}>
                  Tout parcourir
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              }
            />
            {feeds.all.loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3].map(i => (
                  <div
                    key={i}
                    className="h-[340px] animate-pulse rounded-xl bg-muted/40"
                  />
                ))}
              </div>
            ) : feeds.all.bars.length ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {feeds.all.bars.slice(0, 6).map(bar => (
                  <BarCard
                    key={bar.id}
                    bar={bar}
                    onClick={() => navigate(`/bar/${bar.id}`)}
                  />
                ))}
              </div>
            ) : (
              <Card className="border-dashed bg-muted/20">
                <CardContent className="py-10 text-center text-muted-foreground">
                  Aucun bar à afficher pour le moment.
                </CardContent>
              </Card>
            )}
          </section>

          <section>
            <SectionTitle
              eyebrow="Agenda"
              title="Événements autour de vous"
              action={
                <Button
                  variant="ghost"
                  onClick={() => navigate("/events?scope=near")}
                >
                  Agenda complet
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              }
            />
            {feeds.events.loading ? (
              <div className="grid gap-5 lg:grid-cols-2">
                {[1, 2, 3, 4].map(i => (
                  <div
                    key={i}
                    className="h-44 animate-pulse rounded-xl bg-muted/40"
                  />
                ))}
              </div>
            ) : feeds.events.events.length ? (
              <div className="grid gap-5 lg:grid-cols-2">
                {feeds.events.events.map(ev => (
                  <div key={ev.id} className="min-w-0">
                    <EventApiCard
                      event={ev}
                      className="w-full min-w-0 max-w-none snap-none"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <Card className="border-dashed bg-muted/20">
                <CardContent className="py-10 text-center text-muted-foreground">
                  Aucun événement à proximité pour l’instant — élargissez la
                  recherche depuis la page Événements.
                </CardContent>
              </Card>
            )}
          </section>

          {isAuthenticated &&
          (feeds.liked.loading || feeds.liked.bars.length > 0) ? (
            <section>
              <SectionTitle
                eyebrow="Pour vous"
                title="Vos favoris"
                action={
                  <Button
                    variant="ghost"
                    onClick={() => navigate("/bars?liked=true")}
                  >
                    Gérer la liste
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                }
              />
              {feeds.liked.loading ? (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {[1, 2].map(i => (
                    <div
                      key={i}
                      className="h-[340px] animate-pulse rounded-xl bg-muted/40"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {feeds.liked.bars.map(bar => (
                    <BarCard
                      key={bar.id}
                      bar={bar}
                      onClick={() => navigate(`/bar/${bar.id}`)}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : null}

          <section>
            <SectionTitle
              eyebrow="Suggestions"
              title="Recommandés pour vous"
              action={
                <Button
                  variant="ghost"
                  onClick={() => navigate("/bars?recommended=true")}
                >
                  Plus de choix
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              }
            />
            {feeds.recommended.loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3].map(i => (
                  <div
                    key={i}
                    className="h-[340px] animate-pulse rounded-xl bg-muted/40"
                  />
                ))}
              </div>
            ) : feeds.recommended.bars.length ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {feeds.recommended.bars.map(bar => (
                  <BarCard
                    key={bar.id}
                    bar={bar}
                    onClick={() => navigate(`/bar/${bar.id}`)}
                  />
                ))}
              </div>
            ) : (
              <Card className="border-dashed bg-muted/20">
                <CardContent className="py-10 text-center text-muted-foreground">
                  Pas encore de recommandations — explorez la liste complète des
                  bars.
                </CardContent>
              </Card>
            )}
          </section>
        </div>

        <aside className="hidden lg:flex flex-col gap-6 lg:sticky lg:top-24 h-fit">
          {geoDenied}
          {cityCard}

          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Raccourcis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pt-0">
              {shortcutLinks.map(({ href, icon: Icon, label, hint }) => (
                <Button
                  key={href}
                  variant="outline"
                  className="h-auto w-full justify-start gap-3 py-3 text-left"
                  asChild
                >
                  <Link to={href}>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="font-semibold">{label}</span>
                      <span className="text-xs font-normal text-muted-foreground">
                        {hint}
                      </span>
                    </span>
                  </Link>
                </Button>
              ))}
            </CardContent>
          </Card>

          <QRCodeSection />
        </aside>
      </div>
    </div>
  )
}
