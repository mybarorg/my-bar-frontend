/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BarLikeResDto } from '../models/BarLikeResDto';
import type { BarLikeToggleResDto } from '../models/BarLikeToggleResDto';
import type { OffsetPaginatedDto } from '../models/OffsetPaginatedDto';
import type { Order } from '../models/Order';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class BarLikesService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Like a bar
     * @returns BarLikeResDto OK
     * @throws ApiError
     */
    public barLikeControllerCreateV1({
        barId,
    }: {
        barId: string,
    }): CancelablePromise<BarLikeResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/bar-likes/{barId}',
            path: {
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
    /**
     * Get my liked bars
     * @returns any OK
     * @throws ApiError
     */
    public barLikeControllerFindMyLikesV1({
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
            url: '/api/v1/bar-likes/me',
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
     * Toggle liking a bar (like or unlike)
     * @returns BarLikeToggleResDto OK
     * @throws ApiError
     */
    public barLikeControllerToggleV1({
        barId,
    }: {
        barId: string,
    }): CancelablePromise<BarLikeToggleResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/bar-likes/{barId}/toggle',
            path: {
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
    /**
     * Get like by id
     * @returns BarLikeResDto OK
     * @throws ApiError
     */
    public barLikeControllerFindOneV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<BarLikeResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/bar-likes/{id}',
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
     * Remove a like by id
     * @returns any OK
     * @throws ApiError
     */
    public barLikeControllerDeleteV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/api/v1/bar-likes/{id}',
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
