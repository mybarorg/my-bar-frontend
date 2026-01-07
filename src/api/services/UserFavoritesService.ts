/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateUserFavoriteReqDto } from '../models/CreateUserFavoriteReqDto';
import type { OffsetPaginatedDto } from '../models/OffsetPaginatedDto';
import type { Order } from '../models/Order';
import type { UserFavoriteResDto } from '../models/UserFavoriteResDto';
import type { UserFavoriteToggleResDto } from '../models/UserFavoriteToggleResDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class UserFavoritesService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Add a favorite
     * @returns UserFavoriteResDto OK
     * @throws ApiError
     */
    public userFavoriteControllerCreateV1({
        requestBody,
    }: {
        requestBody: CreateUserFavoriteReqDto,
    }): CancelablePromise<UserFavoriteResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/user-favorites',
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
     * Get my favorites
     * @returns any OK
     * @throws ApiError
     */
    public userFavoriteControllerFindMyFavoritesV1({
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
            url: '/api/v1/user-favorites/me',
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
     * @returns UserFavoriteToggleResDto OK
     * @throws ApiError
     */
    public userFavoriteControllerToggleV1({
        requestBody,
    }: {
        requestBody: CreateUserFavoriteReqDto,
    }): CancelablePromise<UserFavoriteToggleResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/user-favorites/toggle',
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
     * @returns UserFavoriteResDto OK
     * @throws ApiError
     */
    public userFavoriteControllerFindOneV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<UserFavoriteResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/user-favorites/{id}',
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
    public userFavoriteControllerDeleteV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/api/v1/user-favorites/{id}',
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
