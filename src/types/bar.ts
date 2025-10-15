export interface Bar {
  id: number
  name: string
  address: string
  rating: number
  image: string
  is_open: boolean
  specialties: string[]
  phone?: string
  coordinates: {
    lat: number
    lng: number
  }
}
