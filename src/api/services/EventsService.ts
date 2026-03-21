/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateEventReqDto } from '../models/CreateEventReqDto';
import type { EventResDto } from '../models/EventResDto';
import type { Order } from '../models/Order';
import type { UpdateEventReqDto } from '../models/UpdateEventReqDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class EventsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Create event
     * @returns EventResDto OK
     * @throws ApiError
     */
    public eventControllerCreateV1({
        requestBody,
    }: {
        requestBody: CreateEventReqDto,
    }): CancelablePromise<EventResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/events',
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
     * Get events
     * @returns EventResDto OK
     * @throws ApiError
     */
    public eventControllerFindManyV1({
        isNearToMe,
        isSoon,
        limit = 10,
        page = 1,
        q,
        order,
        userPositionLat,
        userPositionLong,
    }: {
        isNearToMe: boolean,
        isSoon: boolean,
        limit?: number,
        page?: number,
        q?: string,
        order?: Order,
        userPositionLat?: number,
        userPositionLong?: number,
    }): CancelablePromise<EventResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/events',
            query: {
                'limit': limit,
                'page': page,
                'q': q,
                'order': order,
                'is_near_to_me': isNearToMe,
                'user_position_lat': userPositionLat,
                'user_position_long': userPositionLong,
                'is_soon': isSoon,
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
     * Get event by id
     * @returns EventResDto OK
     * @throws ApiError
     */
    public eventControllerFindOneV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<EventResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/events/{id}',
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
     * Update event
     * @returns EventResDto OK
     * @throws ApiError
     */
    public eventControllerUpdateV1({
        id,
        requestBody,
    }: {
        id: string,
        requestBody: UpdateEventReqDto,
    }): CancelablePromise<EventResDto> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/api/v1/events/{id}',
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
     * Delete event
     * @returns any OK
     * @throws ApiError
     */
    public eventControllerDeleteV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/api/v1/events/{id}',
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
