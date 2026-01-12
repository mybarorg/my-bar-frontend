export interface Review {
    id: number
    author: string
    rating: number
    comment: string
    date: string
}

export interface Bar {
  id: number | string
  name: string
  address: string
  rating: number
  image: string
  is_open: boolean
  price_level?: 1 | 2 | 3
  happy_hour?: boolean
  specialties: string[]
  phone?: string
  email?: string
  website?: string
  coordinates: {
    lat: number
    lng: number
  }
  description?: string
  tags?: string[]
  gallery?: string[]
  reviews?: Review[]
  socials?: {
    instagram?: string
    facebook?: string
  }
  hours?: {
    [key: string]: string
  }
}
