/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { LightBarMemberResDto } from './LightBarMemberResDto';
import type { RoleResDto } from './RoleResDto';
export type UserResDto = {
    id: string;
    username: string;
    email: string;
    bio?: string;
    image: string;
    role: RoleResDto;
    createdAt: string;
    updatedAt: string;
    barMembers: Array<LightBarMemberResDto>;
    isOnboarded?: boolean;
    isMailListSubscribed?: boolean;
};

