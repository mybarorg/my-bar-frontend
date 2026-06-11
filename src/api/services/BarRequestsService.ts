/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { BarRequestEntity } from '../models/BarRequestEntity';
import type { CreateBarRequestDto } from '../models/CreateBarRequestDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class BarRequestsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Request to add a new bar
     * @returns BarRequestEntity OK
     * @throws ApiError
     */
    public barRequestControllerCreateV1({
        requestBody,
    }: {
        requestBody: CreateBarRequestDto,
    }): CancelablePromise<BarRequestEntity> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/bar-requests',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
}
