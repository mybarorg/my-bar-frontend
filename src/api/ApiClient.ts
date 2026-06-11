/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { BaseHttpRequest } from './core/BaseHttpRequest';
import type { OpenAPIConfig } from './core/OpenAPI';
import { AxiosHttpRequest } from './core/AxiosHttpRequest';
import { AttachmentsService } from './services/AttachmentsService';
import { AuthService } from './services/AuthService';
import { BarFavoritesService } from './services/BarFavoritesService';
import { BarLikesService } from './services/BarLikesService';
import { BarMembersService } from './services/BarMembersService';
import { BarMenuItemsService } from './services/BarMenuItemsService';
import { BarMoodsService } from './services/BarMoodsService';
import { BarRequestsService } from './services/BarRequestsService';
import { BarsService } from './services/BarsService';
import { EventsService } from './services/EventsService';
import { HealthService } from './services/HealthService';
import { HomeService } from './services/HomeService';
import { MenuCategoriesService } from './services/MenuCategoriesService';
import { MenuItemsService } from './services/MenuItemsService';
import { RatingsService } from './services/RatingsService';
import { SchedulesService } from './services/SchedulesService';
import { UserEventsService } from './services/UserEventsService';
import { UserFavoritesService } from './services/UserFavoritesService';
import { UsersService } from './services/UsersService';
type HttpRequestConstructor = new (config: OpenAPIConfig) => BaseHttpRequest;
export class ApiClient {
    public readonly attachments: AttachmentsService;
    public readonly auth: AuthService;
    public readonly barFavorites: BarFavoritesService;
    public readonly barLikes: BarLikesService;
    public readonly barMembers: BarMembersService;
    public readonly barMenuItems: BarMenuItemsService;
    public readonly barMoods: BarMoodsService;
    public readonly barRequests: BarRequestsService;
    public readonly bars: BarsService;
    public readonly events: EventsService;
    public readonly health: HealthService;
    public readonly home: HomeService;
    public readonly menuCategories: MenuCategoriesService;
    public readonly menuItems: MenuItemsService;
    public readonly ratings: RatingsService;
    public readonly schedules: SchedulesService;
    public readonly userEvents: UserEventsService;
    public readonly userFavorites: UserFavoritesService;
    public readonly users: UsersService;
    public readonly request: BaseHttpRequest;
    constructor(config?: Partial<OpenAPIConfig>, HttpRequest: HttpRequestConstructor = AxiosHttpRequest) {
        this.request = new HttpRequest({
            BASE: config?.BASE ?? 'http://localhost:3000',
            VERSION: config?.VERSION ?? '1.0',
            WITH_CREDENTIALS: config?.WITH_CREDENTIALS ?? false,
            CREDENTIALS: config?.CREDENTIALS ?? 'include',
            TOKEN: config?.TOKEN,
            USERNAME: config?.USERNAME,
            PASSWORD: config?.PASSWORD,
            HEADERS: config?.HEADERS,
            ENCODE_PATH: config?.ENCODE_PATH,
        });
        this.attachments = new AttachmentsService(this.request);
        this.auth = new AuthService(this.request);
        this.barFavorites = new BarFavoritesService(this.request);
        this.barLikes = new BarLikesService(this.request);
        this.barMembers = new BarMembersService(this.request);
        this.barMenuItems = new BarMenuItemsService(this.request);
        this.barMoods = new BarMoodsService(this.request);
        this.barRequests = new BarRequestsService(this.request);
        this.bars = new BarsService(this.request);
        this.events = new EventsService(this.request);
        this.health = new HealthService(this.request);
        this.home = new HomeService(this.request);
        this.menuCategories = new MenuCategoriesService(this.request);
        this.menuItems = new MenuItemsService(this.request);
        this.ratings = new RatingsService(this.request);
        this.schedules = new SchedulesService(this.request);
        this.userEvents = new UserEventsService(this.request);
        this.userFavorites = new UserFavoritesService(this.request);
        this.users = new UsersService(this.request);
    }
}

