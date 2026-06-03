/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class HealthService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Health check
     * @returns any The Health Check is successful
     * @throws ApiError
     */
    public healthControllerCheck(): CancelablePromise<{
        status?: string;
        info?: Record<string, Record<string, any>> | null;
        error?: Record<string, Record<string, any>> | null;
        details?: Record<string, Record<string, any>>;
    }> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/health',
            errors: {
                503: `The Health Check is not successful`,
            },
        });
    }
    /**
     * Sentry test — development only
     * @returns any
     * @throws ApiError
     */
    public healthControllerGetDebugSentry(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/health/debug-sentry',
        });
    }
}
