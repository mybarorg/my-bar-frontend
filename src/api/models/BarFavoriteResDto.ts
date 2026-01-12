/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { MenuCategoryResDto } from './MenuCategoryResDto';
import type { MenuItemResDto } from './MenuItemResDto';
export type BarFavoriteResDto = {
    id: string;
    menuCategoryId?: string;
    menuItemId?: string;
    menuCategory?: MenuCategoryResDto;
    menuItem?: MenuItemResDto;
    createdAt: string;
    updatedAt: string;
};

