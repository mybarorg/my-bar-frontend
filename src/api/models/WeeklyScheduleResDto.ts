/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { HappyHourScheduleDto } from './HappyHourScheduleDto';
export type WeeklyScheduleResDto = {
    /**
     * Horaires du dimanche
     */
    '0': Array<string>;
    /**
     * Horaires du lundi
     */
    '1': Array<string>;
    /**
     * Horaires du mardi
     */
    '2': Array<string>;
    /**
     * Horaires du mercredi
     */
    '3': Array<string>;
    /**
     * Horaires du jeudi
     */
    '4': Array<string>;
    /**
     * Horaires du vendredi
     */
    '5': Array<string>;
    /**
     * Horaires du samedi
     */
    '6': Array<string>;
    /**
     * Horaires des happy hours (clés de 0 à 6 pour les jours de la semaine)
     */
    happy_hour: HappyHourScheduleDto;
};

