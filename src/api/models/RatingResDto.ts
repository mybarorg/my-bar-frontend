/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { BarResDto } from './BarResDto';
import type { UserResDto } from './UserResDto';
export type RatingResDto = {
    id: string;
    rating: number;
    comment?: string;
    user: UserResDto;
    bar: BarResDto;
    createdAt: string;
    updatedAt: string;
};

