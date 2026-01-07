/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BarMemberResDto } from '../models/BarMemberResDto';
import type { CreateBarMemberReqDto } from '../models/CreateBarMemberReqDto';
import type { OffsetPaginatedDto } from '../models/OffsetPaginatedDto';
import type { Order } from '../models/Order';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class BarMembersService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Get bar members by bar id
     * @returns any OK
     * @throws ApiError
     */
    public barMemberControllerGetBarMembersV1({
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
            url: '/api/v1/bar-members/bar/{barId}',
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
     * Create bar member
     * @returns BarMemberResDto OK
     * @throws ApiError
     */
    public barMemberControllerCreateV1({
        requestBody,
    }: {
        requestBody: CreateBarMemberReqDto,
    }): CancelablePromise<BarMemberResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/bar-members',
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
     * Delete bar member
     * @returns any OK
     * @throws ApiError
     */
    public barMemberControllerDeleteV1({
        id,
    }: {
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/api/v1/bar-members/{id}',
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
