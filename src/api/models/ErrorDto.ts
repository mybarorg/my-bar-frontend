/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { ErrorDetailDto } from './ErrorDetailDto';
export type ErrorDto = {
    timestamp: string;
    statusCode: number;
    error: string;
    errorCode?: string;
    message: string;
    details?: Array<ErrorDetailDto>;
};

