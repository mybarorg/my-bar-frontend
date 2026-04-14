/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { BarResDto } from './BarResDto';
export type EventResDto = {
    id: string;
    bar: BarResDto;
    title: string;
    description?: string;
    url?: string;
    capacity: number;
    currentCapacity: number;
    isFull: boolean;
    startDate: string;
    finishDate: string;
    isStarted: boolean;
    isFinished: boolean;
    createdAt: string;
    updatedAt: string;
    distance?: number;
    favoritePicture?: string;
};

