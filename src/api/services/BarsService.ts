/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BarResDto } from '../models/BarResDto';
import type { CreateBarReqDto } from '../models/CreateBarReqDto';
import type { CursorPaginatedDto } from '../models/CursorPaginatedDto';
import type { OffsetPaginatedDto } from '../models/OffsetPaginatedDto';
import type { Order } from '../models/Order';
import type { UpdateBarReqDto } from '../models/UpdateBarReqDto';
import type { WeeklyScheduleResDto } from '../models/WeeklyScheduleResDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class BarsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Get current bar
     * @returns any OK
     * @throws ApiError
     */
    public barControllerGetCurrentBarV1({
        afterCursor,
        beforeCursor,
        limit = 10,
        q,
    }: {
        afterCursor?: string,
        beforeCursor?: string,
        limit?: number,
        q?: string,
    }): CancelablePromise<OffsetPaginatedDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/bars/me',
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
     * Create bar
     * @returns BarResDto OK
     * @throws ApiError
     */
    public barControllerCreateBarV1({
        requestBody,
    }: {
        requestBody: CreateBarReqDto,
    }): CancelablePromise<BarResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/bars',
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
     * List bars
     * @returns any Paginated list of BarResDto
     * @throws ApiError
     */
    public barControllerFindAllBarsV1({
        isNearToMe,
        recommended,
        limit = 10,
        page = 1,
        q,
        order,
        userPositionLat,
        userPositionLong,
        liked,
        userId,
        search,
        categories,
    }: {
        isNearToMe: boolean,
        recommended: boolean,
        limit?: number,
        page?: number,
        q?: string,
        order?: Order,
        userPositionLat?: number,
        userPositionLong?: number,
        liked?: boolean,
        userId?: string,
        search?: string,
        categories?: Array<string>,
    }): CancelablePromise<OffsetPaginatedDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/bars',
            query: {
                'limit': limit,
                'page': page,
                'q': q,
                'order': order,
                'is_near_to_me': isNearToMe,
                'user_position_lat': userPositionLat,
                'user_position_long': userPositionLong,
                'recommended': recommended,
                'liked': liked,
                'user_id': userId,
                'search': search,
                'categories': categories,
            },
        });
    }
    /**
     * Load more bars
     * @returns any Paginated list of BarResDto
     * @throws ApiError
     */
    public barControllerLoadMoreBarV1({
        isNearToMe,
        recommended,
        afterCursor,
        beforeCursor,
        limit = 10,
        q,
        userPositionLat,
        userPositionLong,
        liked,
        userId,
        search,
        categories,
    }: {
        isNearToMe: boolean,
        recommended: boolean,
        afterCursor?: string,
        beforeCursor?: string,
        limit?: number,
        q?: string,
        userPositionLat?: number,
        userPositionLong?: number,
        liked?: boolean,
        userId?: string,
        search?: string,
        categories?: Array<string>,
    }): CancelablePromise<CursorPaginatedDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/bars/load-more',
            query: {
                'afterCursor': afterCursor,
                'beforeCursor': beforeCursor,
                'limit': limit,
                'q': q,
                'is_near_to_me': isNearToMe,
                'user_position_lat': userPositionLat,
                'user_position_long': userPositionLong,
                'recommended': recommended,
                'liked': liked,
                'user_id': userId,
                'search': search,
                'categories': categories,
            },
        });
    }
    /**
     * Find bars within geographic bounds
     * @returns BarResDto
     * @throws ApiError
     */
    public barControllerFindBarsInBoundsV1({
        northLat,
        westLng,
        southLat,
        eastLng,
    }: {
        /**
         * Latitude du coin supérieur gauche (nord)
         */
        northLat: number,
        /**
         * Longitude du coin supérieur gauche (ouest)
         */
        westLng: number,
        /**
         * Latitude du coin inférieur droit (sud)
         */
        southLat: number,
        /**
         * Longitude du coin inférieur droit (est)
         */
        eastLng: number,
    }): CancelablePromise<Array<BarResDto>> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/bars/bounds',
            query: {
                'northLat': northLat,
                'westLng': westLng,
                'southLat': southLat,
                'eastLng': eastLng,
            },
        });
    }
    /**
     * Find bar by id
     * @returns BarResDto
     * @throws ApiError
     */
    public barControllerFindBarV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<BarResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/bars/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Update bar
     * @returns BarResDto OK
     * @throws ApiError
     */
    public barControllerUpdateBarV1({
        id,
        requestBody,
    }: {
        id: string,
        requestBody: UpdateBarReqDto,
    }): CancelablePromise<BarResDto> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/api/v1/bars/{id}',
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
     * Delete bar
     * @returns any OK
     * @throws ApiError
     */
    public barControllerRemoveBarV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/api/v1/bars/{id}',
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
     * Get weekly opening hours for a bar
     * @returns WeeklyScheduleResDto
     * @throws ApiError
     */
    public barControllerGetWeeklySchedulesV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<WeeklyScheduleResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/bars/{id}/schedules',
            path: {
                'id': id,
            },
        });
    }
}
