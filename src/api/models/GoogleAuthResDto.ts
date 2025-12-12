/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
export type GoogleAuthResDto = {
    /**
     * ID de l'utilisateur
     */
    userId: string;
    /**
     * Token d'accès JWT
     */
    accessToken: string;
    /**
     * Token de rafraîchissement
     */
    refreshToken: string;
    /**
     * Timestamp d'expiration du token
     */
    tokenExpires: number;
    /**
     * Indique si l'utilisateur a été créé (true) ou connecté (false)
     */
    isNewUser: boolean;
};

