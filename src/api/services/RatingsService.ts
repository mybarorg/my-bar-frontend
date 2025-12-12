/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AverageBarRatingResDto } from '../models/AverageBarRatingResDto';
import type { CreateRatingReqDto } from '../models/CreateRatingReqDto';
import type { OffsetPaginatedDto } from '../models/OffsetPaginatedDto';
import type { Order } from '../models/Order';
import type { RatingResDto } from '../models/RatingResDto';
import type { UpdateRatingReqDto } from '../models/UpdateRatingReqDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class RatingsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Get ratings
     * @returns any OK
     * @throws ApiError
     */
    public ratingControllerFindManyV1({
        limit = 10,
        page = 1,
        q,
        order,
        barId,
        userId,
    }: {
        limit?: number,
        page?: number,
        q?: string,
        order?: Order,
        barId?: string,
        userId?: string,
    }): CancelablePromise<OffsetPaginatedDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/ratings',
            query: {
                'limit': limit,
                'page': page,
                'q': q,
                'order': order,
                'barId': barId,
                'userId': userId,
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
     * Create rating
     * @returns RatingResDto OK
     * @throws ApiError
     */
    public ratingControllerCreateV1({
        requestBody,
    }: {
        requestBody: CreateRatingReqDto,
    }): CancelablePromise<RatingResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/ratings',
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
     * Get my ratings
     * @returns any OK
     * @throws ApiError
     */
    public ratingControllerFindMyRatingsV1({
        limit = 10,
        page = 1,
        q,
        order,
        barId,
        userId,
    }: {
        limit?: number,
        page?: number,
        q?: string,
        order?: Order,
        barId?: string,
        userId?: string,
    }): CancelablePromise<OffsetPaginatedDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/ratings/my',
            query: {
                'limit': limit,
                'page': page,
                'q': q,
                'order': order,
                'barId': barId,
                'userId': userId,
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
     * Get ratings for a specific bar
     * @returns any OK
     * @throws ApiError
     */
    public ratingControllerFindBarRatingsV1({
        barId,
        limit = 10,
        page = 1,
        q,
        order,
        userId,
    }: {
        barId: string,
        limit?: number,
        page?: number,
        q?: string,
        order?: Order,
        userId?: string,
    }): CancelablePromise<OffsetPaginatedDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/ratings/bar/{barId}',
            path: {
                'barId': barId,
            },
            query: {
                'limit': limit,
                'page': page,
                'q': q,
                'order': order,
                'userId': userId,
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
     * Get average rating for a bar
     * @returns AverageBarRatingResDto OK
     * @throws ApiError
     */
    public ratingControllerGetBarAverageRatingV1({
        barId,
    }: {
        barId: string,
    }): CancelablePromise<AverageBarRatingResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/ratings/bar/{barId}/average',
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
     * Get my rating for a specific bar
     * @returns RatingResDto OK
     * @throws ApiError
     */
    public ratingControllerFindMyRatingForBarV1({
        barId,
    }: {
        barId: string,
    }): CancelablePromise<RatingResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/ratings/bar/{barId}/my',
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
     * Get rating by id
     * @returns RatingResDto OK
     * @throws ApiError
     */
    public ratingControllerFindOneV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<RatingResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/ratings/{id}',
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
     * Update rating
     * @returns RatingResDto OK
     * @throws ApiError
     */
    public ratingControllerUpdateV1({
        id,
        requestBody,
    }: {
        id: string,
        requestBody: UpdateRatingReqDto,
    }): CancelablePromise<RatingResDto> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/api/v1/ratings/{id}',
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
     * Delete rating
     * @returns any OK
     * @throws ApiError
     */
    public ratingControllerDeleteV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/api/v1/ratings/{id}',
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
