import { Card, CardContent } from "@/components/ui/card"

export function CategorySection() {
    const categories = [
        {
            id: "beers",
            label: "Bières",
            image: "https://images.unsplash.com/photo-1535958636474-b021ee8876a3?q=80&w=2070&auto=format&fit=crop"
        },
        {
            id: "dancing",
            label: "Bars dansant",
            image: "https://images.unsplash.com/photo-1566737236500-c8ac43014a67?q=80&w=1740&auto=format&fit=crop"
        },
        {
            id: "games",
            label: "Jeux",
            image: "https://images.unsplash.com/photo-1605806616949-1e87b487bc2a?q=80&w=1887&auto=format&fit=crop"
        }
    ]

    return (
        <div className="grid grid-cols-3 gap-3">
            {categories.map((category) => (
                <Card
                    key={category.id}
                    className="overflow-hidden border-0 shadow-none bg-transparent cursor-pointer group relative aspect-[4/5] rounded-2xl"
                >
                    <div className="absolute inset-0">
                        <img
                            src={category.image}
                            alt={category.label}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    </div>
                    <CardContent className="absolute bottom-0 left-0 right-0 p-3 flex items-end justify-center h-full">
                        <span className="text-white font-bold text-sm text-center leading-tight">
                            {category.label}
                        </span>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
