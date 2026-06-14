/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BarCarteReqDto } from '../models/BarCarteReqDto';
import type { BarMenuItemPriceResDto } from '../models/BarMenuItemPriceResDto';
import type { BarMenuItemResDto } from '../models/BarMenuItemResDto';
import type { CreateBarMenuItemReqDto } from '../models/CreateBarMenuItemReqDto';
import type { OffsetPaginatedDto } from '../models/OffsetPaginatedDto';
import type { Order } from '../models/Order';
import type { UpdateBarMenuItemPriceReqDto } from '../models/UpdateBarMenuItemPriceReqDto';
import type { UpdateBarMenuItemReqDto } from '../models/UpdateBarMenuItemReqDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class BarMenuItemsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Upload menu
     * @returns BarCarteReqDto OK
     * @throws ApiError
     */
    public barMenuItemControllerUploadMenuV1({
        formData,
    }: {
        formData: {
            file: Blob;
            barId: string;
        },
    }): CancelablePromise<BarCarteReqDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/bar-menu-items/upload-menu',
            formData: formData,
            mediaType: 'multipart/form-data',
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
     * Get menu upload status
     * @returns any OK
     * @throws ApiError
     */
    public barMenuItemControllerGetUploadStatusV1({
        taskId,
    }: {
        taskId: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/bar-menu-items/upload-status/{taskId}',
            path: {
                'taskId': taskId,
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
     * Create bar menu item
     * @returns BarMenuItemResDto OK
     * @throws ApiError
     */
    public barMenuItemControllerCreateV1({
        requestBody,
    }: {
        requestBody: CreateBarMenuItemReqDto,
    }): CancelablePromise<BarMenuItemResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/bar-menu-items',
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
     * Get all bar menu items
     * @returns any OK
     * @throws ApiError
     */
    public barMenuItemControllerFindAllV1({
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
            url: '/api/v1/bar-menu-items',
            query: {
                'limit': limit,
                'page': page,
                'q': q,
                'order': order,
            },
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * Get all menu items for a specific bar
     * @returns any OK
     * @throws ApiError
     */
    public barMenuItemControllerFindByBarV1({
        barId,
        limit = 10,
        page = 1,
        q,
        order,
    }: {
        barId: string,
        limit?: number,
        page?: number,
        q?: string,
        order?: Order,
    }): CancelablePromise<OffsetPaginatedDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/bar-menu-items/bar/{barId}',
            path: {
                'barId': barId,
            },
            query: {
                'limit': limit,
                'page': page,
                'q': q,
                'order': order,
            },
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * Get bar menu item by id
     * @returns BarMenuItemResDto OK
     * @throws ApiError
     */
    public barMenuItemControllerFindOneV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<BarMenuItemResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/bar-menu-items/{id}',
            path: {
                'id': id,
            },
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * Update bar menu item
     * @returns BarMenuItemResDto OK
     * @throws ApiError
     */
    public barMenuItemControllerUpdateV1({
        id,
        requestBody,
    }: {
        id: string,
        requestBody: UpdateBarMenuItemReqDto,
    }): CancelablePromise<BarMenuItemResDto> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/api/v1/bar-menu-items/{id}',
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
     * Delete bar menu item
     * @returns any OK
     * @throws ApiError
     */
    public barMenuItemControllerDeleteV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/api/v1/bar-menu-items/{id}',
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
     * Add a price to a bar menu item
     * @returns BarMenuItemPriceResDto OK
     * @throws ApiError
     */
    public barMenuItemControllerCreatePriceV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<BarMenuItemPriceResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/bar-menu-items/{id}/prices',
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
     * Get all prices for a bar menu item
     * @returns BarMenuItemPriceResDto OK
     * @throws ApiError
     */
    public barMenuItemControllerFindPricesV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<BarMenuItemPriceResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/bar-menu-items/{id}/prices',
            path: {
                'id': id,
            },
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * Update a price
     * @returns BarMenuItemPriceResDto OK
     * @throws ApiError
     */
    public barMenuItemControllerUpdatePriceV1({
        priceId,
        requestBody,
    }: {
        priceId: string,
        requestBody: UpdateBarMenuItemPriceReqDto,
    }): CancelablePromise<BarMenuItemPriceResDto> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/api/v1/bar-menu-items/prices/{priceId}',
            path: {
                'priceId': priceId,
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
     * Delete a price
     * @returns any OK
     * @throws ApiError
     */
    public barMenuItemControllerDeletePriceV1({
        priceId,
    }: {
        priceId: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/api/v1/bar-menu-items/prices/{priceId}',
            path: {
                'priceId': priceId,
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
