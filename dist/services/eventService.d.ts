import { Event, CreateEventDTO, UpdateEventDTO } from '../models/types';
export declare class EventService {
    createEvent(organizerId: string, eventData: CreateEventDTO): Promise<Event>;
    updateEvent(eventId: string, organizerId: string, eventData: UpdateEventDTO): Promise<Event>;
    deleteEvent(eventId: string, organizerId: string): Promise<void>;
    getEvent(eventId: string): Promise<Event | null>;
    getAllEvents(): Promise<Event[]>;
    private mapRowToEvent;
}
export declare const eventService: EventService;
//# sourceMappingURL=eventService.d.ts.map