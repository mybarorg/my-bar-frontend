/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateMenuCategoryReqDto } from '../models/CreateMenuCategoryReqDto';
import type { MenuCategoryResDto } from '../models/MenuCategoryResDto';
import type { OffsetPaginatedDto } from '../models/OffsetPaginatedDto';
import type { Order } from '../models/Order';
import type { UpdateMenuCategoryReqDto } from '../models/UpdateMenuCategoryReqDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class MenuCategoriesService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Create menu category
     * @returns MenuCategoryResDto OK
     * @throws ApiError
     */
    public menuCategoryControllerCreateV1({
        requestBody,
    }: {
        requestBody: CreateMenuCategoryReqDto,
    }): CancelablePromise<MenuCategoryResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/menu-categories',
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
     * Get all menu categories
     * @returns any OK
     * @throws ApiError
     */
    public menuCategoryControllerFindAllV1({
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
            url: '/api/v1/menu-categories',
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
     * Get menu category by id
     * @returns MenuCategoryResDto OK
     * @throws ApiError
     */
    public menuCategoryControllerFindOneV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<MenuCategoryResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/menu-categories/{id}',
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
     * Update menu category
     * @returns MenuCategoryResDto OK
     * @throws ApiError
     */
    public menuCategoryControllerUpdateV1({
        id,
        requestBody,
    }: {
        id: string,
        requestBody: UpdateMenuCategoryReqDto,
    }): CancelablePromise<MenuCategoryResDto> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/api/v1/menu-categories/{id}',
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
     * Delete menu category
     * @returns any OK
     * @throws ApiError
     */
    public menuCategoryControllerDeleteV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/api/v1/menu-categories/{id}',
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
}
