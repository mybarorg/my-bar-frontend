/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateUserEventReqDto } from '../models/CreateUserEventReqDto';
import type { UserEventResDto } from '../models/UserEventResDto';
import type { UserEventUpcomingCountDto } from '../models/UserEventUpcomingCountDto';
import type { ValidateQrReqDto } from '../models/ValidateQrReqDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class UserEventsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Create user-event
     * @returns UserEventResDto OK
     * @throws ApiError
     */
    public userEventControllerCreateV1({
        requestBody,
    }: {
        requestBody: CreateUserEventReqDto,
    }): CancelablePromise<UserEventResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/user-events',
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
     * Delete user-event
     * @returns any OK
     * @throws ApiError
     */
    public userEventControllerDeleteV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/api/v1/user-events/{id}',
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
     * Count my upcoming events
     * @returns UserEventUpcomingCountDto OK
     * @throws ApiError
     */
    public userEventControllerCountUpcomingV1(): CancelablePromise<UserEventUpcomingCountDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/user-events/me/upcoming/count',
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
     * Get my events
     * @returns UserEventResDto OK
     * @throws ApiError
     */
    public userEventControllerGetMyEventsV1(): CancelablePromise<Array<UserEventResDto>> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/user-events/me',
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
     * Validate QR code
     * @returns UserEventResDto OK
     * @throws ApiError
     */
    public userEventControllerValidateQrCodeV1({
        requestBody,
    }: {
        requestBody: ValidateQrReqDto,
    }): CancelablePromise<UserEventResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/user-events/validate',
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
