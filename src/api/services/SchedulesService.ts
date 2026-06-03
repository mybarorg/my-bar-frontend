/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateScheduleReqDto } from '../models/CreateScheduleReqDto';
import type { OffsetPaginatedDto } from '../models/OffsetPaginatedDto';
import type { Order } from '../models/Order';
import type { ScheduleResDto } from '../models/ScheduleResDto';
import type { UpdateScheduleReqDto } from '../models/UpdateScheduleReqDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class SchedulesService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Get all schedules
     * @returns any OK
     * @throws ApiError
     */
    public scheduleControllerFindAllV1({
        limit = 10,
        page = 1,
        q,
        order,
        barId,
    }: {
        limit?: number,
        page?: number,
        q?: string,
        order?: Order,
        barId?: string,
    }): CancelablePromise<OffsetPaginatedDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/schedules',
            query: {
                'limit': limit,
                'page': page,
                'q': q,
                'order': order,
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
     * Create schedule
     * @returns ScheduleResDto OK
     * @throws ApiError
     */
    public scheduleControllerCreateV1({
        requestBody,
    }: {
        requestBody: CreateScheduleReqDto,
    }): CancelablePromise<ScheduleResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/schedules',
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
     * Get schedule by id
     * @returns ScheduleResDto OK
     * @throws ApiError
     */
    public scheduleControllerFindOneV1(): CancelablePromise<ScheduleResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/schedules/{id}',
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
     * Update schedule
     * @returns ScheduleResDto OK
     * @throws ApiError
     */
    public scheduleControllerUpdateV1({
        requestBody,
    }: {
        requestBody: UpdateScheduleReqDto,
    }): CancelablePromise<ScheduleResDto> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/api/v1/schedules/{id}',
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
     * Delete schedule
     * @returns any OK
     * @throws ApiError
     */
    public scheduleControllerDeleteV1(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/api/v1/schedules/{id}',
            errors: {
                400: `Bad Request`,
                401: `Unauthorized`,
                403: `Forbidden`,
                404: `Not Found`,
                500: `Internal Server Error`,
            },
        });
    }
}
