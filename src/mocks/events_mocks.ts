import { Event } from "@/types/event"

const events: Event[] = [
    {
        id: 1,
        title: "Soirée Halloween",
        date: "2025-10-31",
        startTime: "20:00",
        endTime: "02:00",
        barId: 1,
        type: "Soirée",
        subType: "Déguisée",
        image: "https://images.unsplash.com/photo-1505236858219-8359eb29e329?q=80&w=2062&auto=format&fit=crop",
        description: "Venez fêter Halloween avec nous ! Concours du meilleur costume, cocktails effrayants et ambiance terrifiante garantie.",
        location: "Amiens",
        tags: ["Halloween", "Costume", "DJ"]
    },
    {
        id: 2,
        title: "Concert Jazz Live",
        date: "2025-11-05",
        startTime: "19:30",
        endTime: "22:00",
        barId: 2,
        type: "Concert",
        subType: "Jazz",
        image: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?q=80&w=2032&auto=format&fit=crop",
        description: "Le trio Jazz 'Blue Note' vient enflammer la scène de L'Adress. Une soirée tout en douceur et en swing.",
        location: "Amiens",
        tags: ["Live", "Jazz", "Vin"]
    },
    {
        id: 3,
        title: "Match France - Irlande",
        date: "2025-11-10",
        startTime: "21:00",
        barId: 3,
        type: "Sport",
        subType: "Rugby",
        image: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?q=80&w=2070&auto=format&fit=crop",
        description: "Retransmission du match sur écran géant. Pinte à 5€ pendant le match !",
        location: "Amiens",
        tags: ["Rugby", "Sport", "Happy Hour"]
    },
    {
        id: 4,
        title: "Karaoké Night",
        date: "2025-11-12",
        startTime: "21:00",
        endTime: "01:00",
        barId: 1,
        type: "Soirée",
        subType: "Karaoké",
        image: "https://images.unsplash.com/photo-1516280440614-6697288d5d38?q=80&w=2070&auto=format&fit=crop",
        description: "C'est vous la star ce soir ! Venez chanter vos tubes préférés.",
        location: "Amiens",
        tags: ["Chant", "Ambiance"]
    },
    {
        id: 5,
        title: "Dégustation de Vins",
        date: "2025-11-15",
        startTime: "18:00",
        endTime: "20:00",
        barId: 2,
        type: "Culture",
        subType: "Dégustation",
        image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?q=80&w=2070&auto=format&fit=crop",
        description: "Découverte des vins de la vallée du Rhône avec notre sommelier.",
        location: "Amiens",
        tags: ["Vin", "Gastronomie"]
    }
]

export default events
