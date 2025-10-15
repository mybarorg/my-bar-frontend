import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Beer, MapPin, Star } from "lucide-react"
import { Bar } from "@/types/bar"

interface BarCardProps {
    bar: Bar
}

export function BarCard({ bar }: BarCardProps) {
    return (
        <div className="p-1">
            <Card className="rounded-xl p-2 gap-1">
                <CardContent className="flex aspect-[16/9] items-center justify-center p-0 overflow-hidden">
                    {bar.image && bar.image.trim() !== "" ? (
                        <img src={bar.image} alt={bar.name} className="w-full h-full object-cover rounded-md" />
                    ) : (
                        <div className="w-full h-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center rounded-md">
                            <img src="/beer.png" alt="Beer" className="w-16 h-16 object-contain opacity-50" />
                        </div>
                    )}
                </CardContent>
                <CardHeader className="p-2 px-0">
                    <CardTitle>
                        <Badge variant={bar.is_open ? "success" : "destructive"}>
                            {bar.is_open ? "Ouvert" : "Fermé"}
                        </Badge>
                    </CardTitle>
                    <div className="flex items-center gap-2">
                        <CardTitle className="flex items-center gap-2">{bar.name}</CardTitle>
                        <Label className="flex items-center gap-0.5 text-xs">
                            {bar.rating} <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        </Label>
                    </div>
                    <CardDescription className="flex items-center gap-1 overflow-hidden">
                        <MapPin className="shrink-0 h-3 w-3 text-muted-foreground" />
                        <span className="truncate">{bar.address}</span>
                    </CardDescription>
                    <CardDescription className="flex items-center gap-1 overflow-hidden">
                        <Beer className="shrink-0 h-3 w-3 text-muted-foreground" />
                        <span className="truncate">{bar.specialties.join(", ")}</span>
                    </CardDescription>
                </CardHeader>
            </Card>
        </div>
    )
}
