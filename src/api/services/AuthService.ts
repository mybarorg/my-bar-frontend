/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { GoogleAuthReqDto } from '../models/GoogleAuthReqDto';
import type { GoogleAuthResDto } from '../models/GoogleAuthResDto';
import type { LoginReqDto } from '../models/LoginReqDto';
import type { LoginResDto } from '../models/LoginResDto';
import type { RefreshReqDto } from '../models/RefreshReqDto';
import type { RefreshResDto } from '../models/RefreshResDto';
import type { RegisterReqDto } from '../models/RegisterReqDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class AuthService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Sign in
     * @returns LoginResDto OK
     * @throws ApiError
     */
    public authControllerSignInV1({
        requestBody,
    }: {
        requestBody: LoginReqDto,
    }): CancelablePromise<LoginResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/auth/email/login',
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
    /**
     * @returns any OK
     * @throws ApiError
     */
    public authControllerRegisterV1({
        requestBody,
    }: {
        requestBody: RegisterReqDto,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/auth/email/register',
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
    /**
     * Logout
     * @returns any OK
     * @throws ApiError
     */
    public authControllerLogoutV1(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/auth/logout',
            errors: {
                400: `Bad Request`,
                401: `Unauthorized`,
                403: `Forbidden`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * Refresh token
     * @returns RefreshResDto OK
     * @throws ApiError
     */
    public authControllerRefreshV1({
        requestBody,
    }: {
        requestBody: RefreshReqDto,
    }): CancelablePromise<RefreshResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/auth/refresh',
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
    /**
     * @returns any OK
     * @throws ApiError
     */
    public authControllerForgotPasswordV1(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/auth/forgot-password',
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * @returns any OK
     * @throws ApiError
     */
    public authControllerVerifyForgotPasswordV1(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/auth/verify/forgot-password',
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * @returns any OK
     * @throws ApiError
     */
    public authControllerResetPasswordV1(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/auth/reset-password',
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * @returns any OK
     * @throws ApiError
     */
    public authControllerVerifyEmailV1(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/v1/auth/verify/email',
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * @returns any OK
     * @throws ApiError
     */
    public authControllerResendVerifyEmailV1(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/auth/verify/email/resend',
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
                404: `Not Found`,
                422: `Unprocessable Entity`,
                500: `Internal Server Error`,
            },
        });
    }
    /**
     * Authentification avec Google
     * @returns GoogleAuthResDto Connecte ou enregistre un utilisateur avec un token Google
     * @throws ApiError
     */
    public authControllerSignInWithGoogleV1({
        requestBody,
    }: {
        requestBody: GoogleAuthReqDto,
    }): CancelablePromise<GoogleAuthResDto> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/v1/auth/google',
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
