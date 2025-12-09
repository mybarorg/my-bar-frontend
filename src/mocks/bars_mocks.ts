import { Bar } from "@/types/bar"

const bars: Bar[] = [
    {
        id: 1,
        name: "Le Baobar",
        address: "1 rue de la Paix, Amiens",
        rating: 4.5,
        image: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=1974&auto=format&fit=crop",
        is_open: true,
        price_level: 2,
        happy_hour: true,
        specialties: ["Bières", "Cocktails"],
        coordinates: { lat: 49.894, lng: 2.295 },
        description: "Le Baobar est un lieu incontournable pour les amateurs de bières artisanales et de cocktails créatifs. Situé en plein cœur d'Amiens, nous vous accueillons dans une ambiance chaleureuse et décontractée. Profitez de notre terrasse en été et de nos soirées à thème tout au long de l'année.",
        tags: ["Bière", "Terrasse", "Ambiance", "Jeux"],
        phone: "+33 3 22 00 00 00",
        email: "contact@lebaobar.fr",
        website: "https://lebaobar.fr",
        hours: {
            "Lundi - Jeudi": "17h00 - 01h00",
            "Vendredi": "17h00 - 02h00",
            "Samedi": "15h00 - 02h00",
            "Dimanche": "Fermé"
        },
        socials: {
            instagram: "lebaobar_amiens",
            facebook: "LeBaobarAmiens"
        },
        gallery: [
            "https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=1974&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?q=80&w=1974&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1575444758702-4a6b9222336e?q=80&w=2070&auto=format&fit=crop"
        ],
        reviews: [
            {
                id: 1,
                author: "Thomas D.",
                rating: 5,
                comment: "Super ambiance et grand choix de bières !",
                date: "2023-12-01"
            },
            {
                id: 2,
                author: "Marie L.",
                rating: 4,
                comment: "Très sympa mais un peu bruyant le samedi soir.",
                date: "2023-11-20"
            }
        ]
    },
    {
        id: 2,
        name: "L'Adress",
        address: "15 rue des Jacobins, Amiens",
        rating: 4.2,
        image: "https://images.unsplash.com/photo-1470337458703-46ad1756a187?q=80&w=2069&auto=format&fit=crop",
        is_open: true,
        price_level: 3,
        happy_hour: false,
        specialties: ["Vins", "Planches"],
        coordinates: { lat: 49.892, lng: 2.299 },
        description: "Bar à vin élégant proposant une large sélection de vins de toutes régions, accompagnés de planches de charcuterie et fromages affinés.",
        tags: ["Vin", "Cosy", "Romantique"],
        phone: "+33 3 22 11 11 11",
        hours: {
            "Mardi - Samedi": "18h00 - 00h00",
            "Dimanche - Lundi": "Fermé"
        }
    },
    {
        id: 3,
        name: "My Pub",
        address: "5 rue de la République, Amiens",
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?q=80&w=1974&auto=format&fit=crop",
        is_open: false,
        price_level: 1,
        happy_hour: true,
        specialties: ["Pub", "Sport"],
        coordinates: { lat: 49.891, lng: 2.293 },
        description: "Le pub irlandais par excellence. Retransmission de tous les matchs, fléchettes, et une ambiance de folie les soirs de match.",
        tags: ["Sport", "Pub", "Bières"],
        phone: "+33 3 22 22 22 22",
        hours: {
            "Tous les jours": "16h00 - 02h00"
        }
    }
]

export default bars
