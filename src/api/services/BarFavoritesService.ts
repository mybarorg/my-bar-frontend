/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BarFavoriteResDto } from '../models/BarFavoriteResDto';
import type { BarFavoriteToggleResDto } from '../models/BarFavoriteToggleResDto';
import type { CreateBarFavoriteReqDto } from '../models/CreateBarFavoriteReqDto';
import type { OffsetPaginatedDto } from '../models/OffsetPaginatedDto';
import type { Order } from '../models/Order';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class BarFavoritesService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Add a menu category or item to bar favorites
     * @returns BarFavoriteResDto OK
     * @throws ApiError
     */
    public barFavoriteControllerCreateV1({
        barId,
        requestBody,
    }: {
        barId: string,
        requestBody: CreateBarFavoriteReqDto,
    }): CancelablePromise<BarFavoriteResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/bar-favorites/{barId}',
            path: {
                'barId': barId,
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
     * Get favorites for a specific bar
     * @returns any OK
     * @throws ApiError
     */
    public barFavoriteControllerFindBarFavoritesV1({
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
            url: '/api/v1/bar-favorites/bar/{barId}',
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
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * Toggle a favorite (add or remove)
     * @returns BarFavoriteToggleResDto OK
     * @throws ApiError
     */
    public barFavoriteControllerToggleV1({
        barId,
        requestBody,
    }: {
        barId: string,
        requestBody: CreateBarFavoriteReqDto,
    }): CancelablePromise<BarFavoriteToggleResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/bar-favorites/{barId}/toggle',
            path: {
                'barId': barId,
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
     * Get favorite by id
     * @returns BarFavoriteResDto OK
     * @throws ApiError
     */
    public barFavoriteControllerFindOneV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<BarFavoriteResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/bar-favorites/{id}',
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
     * Remove a favorite
     * @returns any OK
     * @throws ApiError
     */
    public barFavoriteControllerDeleteV1({
        id,
        barId,
    }: {
        id: string,
        barId: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/api/v1/bar-favorites/{barId}/{id}',
            path: {
                'id': id,
                'barId': barId,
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
