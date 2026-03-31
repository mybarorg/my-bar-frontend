/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BarMoodResDto } from '../models/BarMoodResDto';
import type { CreateBarMoodReqDto } from '../models/CreateBarMoodReqDto';
import type { OffsetPaginatedDto } from '../models/OffsetPaginatedDto';
import type { Order } from '../models/Order';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class BarMoodsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Add a mood category to a bar
     * @returns BarMoodResDto OK
     * @throws ApiError
     */
    public barMoodControllerCreateV1({
        requestBody,
    }: {
        requestBody: CreateBarMoodReqDto,
    }): CancelablePromise<BarMoodResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/bar-moods',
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
     * @returns any Paginated list of BarMoodResDto
     * @throws ApiError
     */
    public barMoodControllerFindAllV1({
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
            url: '/api/v1/bar-moods',
            query: {
                'limit': limit,
                'page': page,
                'q': q,
                'order': order,
            },
        });
    }
    /**
     * Get all moods for a specific bar
     * @returns any OK
     * @throws ApiError
     */
    public barMoodControllerFindByBarV1({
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
            url: '/api/v1/bar-moods/bar/{barId}',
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
     * Get bar mood by id
     * @returns BarMoodResDto OK
     * @throws ApiError
     */
    public barMoodControllerFindOneV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<BarMoodResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/bar-moods/{id}',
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
     * Delete bar mood
     * @returns any OK
     * @throws ApiError
     */
    public barMoodControllerDeleteV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/api/v1/bar-moods/{id}',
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
