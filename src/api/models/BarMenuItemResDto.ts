/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { BarMenuItemPriceResDto } from './BarMenuItemPriceResDto';
import type { BarResDto } from './BarResDto';
import type { MenuItemResDto } from './MenuItemResDto';
export type BarMenuItemResDto = {
    id: string;
    barId: string;
    menuItemId: string;
    bar: BarResDto;
    menuItem: MenuItemResDto;
    isAvailable: boolean;
    sort: number;
    description?: string;
    image?: string;
    prices: Array<BarMenuItemPriceResDto>;
    createdAt: string;
    updatedAt: string;
};

