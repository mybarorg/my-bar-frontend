/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { UserResDto } from './UserResDto';
export type BarResDto = {
    id: string;
    name: string;
    address: string;
    city?: string;
    postalCode?: string;
    country?: string;
    latitude?: number;
    longitude?: number;
    phone?: string;
    email: string;
    website?: string;
    owner: UserResDto;
    createdAt: string;
    updatedAt: string;
    favoritePicture?: string;
    rating?: number;
    is_open: boolean;
    is_happy_hour: boolean;
    favorites: Array<string>;
    price_level?: number;
    distance?: number;
};

