/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateMenuItemReqDto } from '../models/CreateMenuItemReqDto';
import type { MenuItemResDto } from '../models/MenuItemResDto';
import type { OffsetPaginatedDto } from '../models/OffsetPaginatedDto';
import type { Order } from '../models/Order';
import type { UpdateMenuItemReqDto } from '../models/UpdateMenuItemReqDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class MenuItemsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Create menu item
     * @returns MenuItemResDto OK
     * @throws ApiError
     */
    public menuItemControllerCreateV1({
        requestBody,
    }: {
        requestBody: CreateMenuItemReqDto,
    }): CancelablePromise<MenuItemResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/menu-items',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * Get all menu items
     * @returns any OK
     * @throws ApiError
     */
    public menuItemControllerFindAllV1({
        limit = 10,
        page = 1,
        q,
        order,
    }: {
        limit?: number,
        page?: number,
        q?: string,
        order?: Order,
    }): CancelablePromise<OffsetPaginatedDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/menu-items',
            query: {
                'limit': limit,
                'page': page,
                'q': q,
                'order': order,
            },
            errors: {
                400: `Bad Request`,
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * Get menu item by id
     * @returns MenuItemResDto OK
     * @throws ApiError
     */
    public menuItemControllerFindOneV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<MenuItemResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/menu-items/{id}',
            path: {
                'id': id,
            },
            errors: {
                400: `Bad Request`,
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * Update menu item
     * @returns MenuItemResDto OK
     * @throws ApiError
     */
    public menuItemControllerUpdateV1({
        id,
        requestBody,
    }: {
        id: string,
        requestBody: UpdateMenuItemReqDto,
    }): CancelablePromise<MenuItemResDto> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/api/v1/menu-items/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * Delete menu item
     * @returns any OK
     * @throws ApiError
     */
    public menuItemControllerDeleteV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/api/v1/menu-items/{id}',
            path: {
                'id': id,
            },
            errors: {
                400: `Bad Request`,
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * Get all items for a category
     * @returns any OK
     * @throws ApiError
     */
    public menuItemControllerFindByCategoryV1({
        categoryId,
        limit = 10,
        page = 1,
        q,
        order,
    }: {
        categoryId: string,
        limit?: number,
        page?: number,
        q?: string,
        order?: Order,
    }): CancelablePromise<OffsetPaginatedDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/menu-items/category/{categoryId}',
            path: {
                'categoryId': categoryId,
            },
            query: {
                'limit': limit,
                'page': page,
                'q': q,
                'order': order,
            },
            errors: {
                400: `Bad Request`,
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
}
