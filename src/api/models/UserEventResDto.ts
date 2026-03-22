/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { EventResDto } from './EventResDto';
import type { UserResDto } from './UserResDto';
export type UserEventResDto = {
    id: string;
    user: UserResDto;
    event: EventResDto;
    isUsed: boolean;
    qrcode: string;
};

