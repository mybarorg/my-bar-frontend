/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { BarMemberResDto } from './BarMemberResDto';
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
    owner: UserResDto;
    createdAt: string;
    updatedAt: string;
    favoritePicture?: string;
    members: Array<BarMemberResDto>;
};

