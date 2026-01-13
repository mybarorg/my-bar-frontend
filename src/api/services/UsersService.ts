/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateUserReqDto } from '../models/CreateUserReqDto';
import type { CursorPaginatedDto } from '../models/CursorPaginatedDto';
import type { OffsetPaginatedDto } from '../models/OffsetPaginatedDto';
import type { Order } from '../models/Order';
import type { UpdateOnboardingStatusReqDto } from '../models/UpdateOnboardingStatusReqDto';
import type { UpdateUserReqDto } from '../models/UpdateUserReqDto';
import type { UserResDto } from '../models/UserResDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class UsersService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Get current user
     * @returns UserResDto OK
     * @throws ApiError
     */
    public userControllerGetCurrentUserV1(): CancelablePromise<UserResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/users/me',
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
     * Create user
     * @returns UserResDto OK
     * @throws ApiError
     */
    public userControllerCreateUserV1({
        requestBody,
    }: {
        requestBody: CreateUserReqDto,
    }): CancelablePromise<UserResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/users',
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
     * List users
     * @returns any OK
     * @throws ApiError
     */
    public userControllerFindAllUsersV1({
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
            url: '/api/v1/users',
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
     * Load more users
     * @returns any OK
     * @throws ApiError
     */
    public userControllerLoadMoreUsersV1({
        afterCursor,
        beforeCursor,
        limit = 10,
        q,
    }: {
        afterCursor?: string,
        beforeCursor?: string,
        limit?: number,
        q?: string,
    }): CancelablePromise<CursorPaginatedDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/users/load-more',
            query: {
                'afterCursor': afterCursor,
                'beforeCursor': beforeCursor,
                'limit': limit,
                'q': q,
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
     * Find user by id
     * @returns UserResDto OK
     * @throws ApiError
     */
    public userControllerFindUserV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<UserResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/users/{id}',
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
     * Update user
     * @returns UserResDto OK
     * @throws ApiError
     */
    public userControllerUpdateUserV1({
        id,
        requestBody,
    }: {
        id: string,
        requestBody: UpdateUserReqDto,
    }): CancelablePromise<UserResDto> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/api/v1/users/{id}',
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
     * Delete user
     * @returns any OK
     * @throws ApiError
     */
    public userControllerRemoveUserV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/api/v1/users/{id}',
            path: {
                'id': id,
            },
            errors: {
                400: `Bad Request`,
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * @returns any OK
     * @throws ApiError
     */
    public userControllerChangePasswordV1(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/users/me/change-password',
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
     * Update onboarding status
     * @returns any OK
     * @throws ApiError
     */
    public userControllerUpdateOnboardingStatusV1({
        requestBody,
    }: {
        requestBody: UpdateOnboardingStatusReqDto,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/api/v1/users/me/onboarding',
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
}
