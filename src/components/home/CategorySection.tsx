import { Card, CardContent } from "@/components/ui/card"
import { useNavigate } from "react-router-dom"

export function CategorySection() {
  const navigate = useNavigate()

  const categories = [
    {
      id: "beers",
      label: "Bières",
      image:
        "https://images.unsplash.com/photo-1567696911980-2eed69a46042?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      id: "dancing",
      label: "Bars dansant",
      image:
        "https://images.unsplash.com/photo-1566737236500-c8ac43014a67?q=80&w=1740&auto=format&fit=crop",
    },
    {
      id: "sports",
      label: "Sports",
      image:
        "https://images.unsplash.com/photo-1709131121957-87cb1a693e82?q=80&w=1171&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
  ]

  return (
    <div className="grid grid-cols-3 gap-3">
      {categories.map(category => (
        <Card
          key={category.id}
          className="overflow-hidden border-0 shadow-none bg-transparent cursor-pointer group relative aspect-[4/5] rounded-2xl"
          onClick={() =>
            navigate("/search", { state: { query: category.label } })
          }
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
