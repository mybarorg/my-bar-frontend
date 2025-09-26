import { Bar } from "@/types/bar"

const bars: Bar[] = [
  {
    id: 1,
    name: "Le Baobar",
    address: "2 Rue de la Paix, 75001 Paris",
    rating: 4.5,
    image: "https://live.staticflickr.com/2487/3946892256_8e43377b91_b.jpg",
    is_open: true,
    specialties: ["Bière", "Rhum"],
    coordinates: { lat: 48.8566, lng: 2.3522 },
  },
  {
    id: 2,
    name: "Le Bar du Coin",
    address: "15 Rue de Rivoli, 75001 Paris",
    rating: 4.2,
    image: "https://live.staticflickr.com/2487/3946892256_8e43377b91_b.jpg",
    is_open: true,
    specialties: ["Pizza", "Pâtes", "Salades"],
    coordinates: { lat: 48.8606, lng: 2.3376 },
  },
  {
    id: 3,
    name: "Le Bar Fermé",
    address: "8 Boulevard Saint-Germain, 75005 Paris",
    rating: 3.8,
    image: "",
    is_open: false,
    specialties: ["Cocktails", "Tapas"],
    coordinates: { lat: 48.8534, lng: 2.3488 },
  },
  {
    id: 4,
    name: "Le Café des Arts",
    address: "42 Rue de la Roquette, 75011 Paris",
    rating: 4.7,
    image: "https://live.staticflickr.com/2487/3946892256_8e43377b91_b.jpg",
    is_open: true,
    specialties: ["Vin", "Fromage", "Charcuterie"],
    coordinates: { lat: 48.8575, lng: 2.3753 },
  },
  {
    id: 5,
    name: "Le Bistrot Moderne",
    address: "23 Avenue des Champs-Élysées, 75008 Paris",
    rating: 4.1,
    image: "",
    is_open: true,
    specialties: ["Cocktails", "Gastronomie"],
    coordinates: { lat: 48.8698, lng: 2.3073 },
  },
]

export default bars
