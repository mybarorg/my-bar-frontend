/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { BarResDto } from './BarResDto';
export type ScheduleResDto = {
    id: string;
    name?: string;
    description?: string;
    start_hour: string;
    end_hour: string;
    happy_hour_start?: string;
    happy_hour_end?: string;
    day: number;
    bar_id: string;
    bar: BarResDto;
    createdAt: string;
    updatedAt: string;
};

