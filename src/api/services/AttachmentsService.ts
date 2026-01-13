/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AttachmentResDto } from '../models/AttachmentResDto';
import type { UpdateAttachmentReqDto } from '../models/UpdateAttachmentReqDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class AttachmentsService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * Upload a new attachment
     * @returns any OK
     * @throws ApiError
     */
    public attachmentControllerCreate({
        formData,
    }: {
        formData: {
            file: Blob;
            objectId: string;
            objectTypeName: string;
            isFavorite?: boolean;
        },
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/api/attachments',
            formData: formData,
            mediaType: 'multipart/form-data',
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
     * Get all attachments for an object
     * @returns AttachmentResDto
     * @throws ApiError
     */
    public attachmentControllerFindByObject({
        objectTypeName,
        objectId,
    }: {
        objectTypeName: string,
        objectId: string,
    }): CancelablePromise<Array<AttachmentResDto>> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/attachments/{objectTypeName}/{objectId}',
            path: {
                'objectTypeName': objectTypeName,
                'objectId': objectId,
            },
        });
    }
    /**
     * Get a single attachment by id
     * @returns AttachmentResDto
     * @throws ApiError
     */
    public attachmentControllerFindOne({
        id,
    }: {
        id: string,
    }): CancelablePromise<AttachmentResDto> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/api/attachments/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Update an attachment
     * @returns any OK
     * @throws ApiError
     */
    public attachmentControllerUpdate({
        id,
        requestBody,
    }: {
        id: string,
        requestBody: UpdateAttachmentReqDto,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/api/attachments/{id}',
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
     * Delete an attachment
     * @returns any OK
     * @throws ApiError
     */
    public attachmentControllerDelete({
        id,
    }: {
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/api/attachments/{id}',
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
     * Set an attachment as favorite
     * @returns any OK
     * @throws ApiError
     */
    public attachmentControllerSetAsFavorite({
        id,
    }: {
        id: string,
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/api/attachments/{id}/favorite',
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
