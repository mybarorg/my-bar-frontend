/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { PriceItemDto } from './PriceItemDto';
export type CreateBarMenuItemReqDto = {
    barId: string;
    menuItemId: string;
    isAvailable: boolean;
    sort: number;
    description?: string;
    photo?: string;
    prices: Array<PriceItemDto>;
};

