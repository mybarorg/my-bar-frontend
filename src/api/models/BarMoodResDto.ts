/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { BarResDto } from './BarResDto';
import type { MenuCategoryResDto } from './MenuCategoryResDto';
export type BarMoodResDto = {
    id: string;
    barId: string;
    categoryId: string;
    bar?: BarResDto;
    category?: MenuCategoryResDto;
    createdAt: string;
    updatedAt: string;
};

