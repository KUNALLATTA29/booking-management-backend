import { Booking, BookingWithEvent } from '../models/types';
export interface CreateBookingDTO {
    eventId: string;
    tickets: number;
}
export declare class BookingService {
    createBooking(customerId: string, eventId: string, tickets: number): Promise<Booking>;
    getCustomerBookings(customerId: string): Promise<BookingWithEvent[]>;
    getBookingsByEvent(eventId: string): Promise<Booking[]>;
    getBooking(bookingId: string): Promise<Booking | null>;
    private mapRowToBooking;
    private mapRowToBookingWithEvent;
}
export declare const bookingService: BookingService;
//# sourceMappingURL=bookingService.d.ts.map