export interface User {
    id: string;
    email: string;
    passwordHash: string;
    role: 'organizer' | 'customer';
    createdAt: Date;
}
export interface Event {
    id: string;
    organizerId: string;
    title: string;
    description: string;
    date: Date;
    location: string;
    totalTickets: number;
    remainingTickets: number;
    createdAt: Date;
    updatedAt: Date;
}
export interface Booking {
    id: string;
    customerId: string;
    eventId: string;
    tickets: number;
    createdAt: Date;
}
export interface BookingWithEvent {
    id: string;
    customerId: string;
    eventId: string;
    tickets: number;
    createdAt: Date;
    event: {
        id: string;
        title: string;
        description: string;
        date: Date;
        location: string;
        totalTickets: number;
        remainingTickets: number;
    };
}
export interface CreateEventDTO {
    title: string;
    description: string;
    date: string;
    location: string;
    totalTickets: number;
}
export interface UpdateEventDTO {
    title?: string;
    description?: string;
    date?: string;
    location?: string;
    totalTickets?: number;
}
export interface BookingConfirmationJob {
    bookingId: string;
    customerEmail: string;
    eventTitle: string;
    tickets: number;
}
export interface EventUpdateNotificationJob {
    eventId: string;
    eventTitle: string;
    updatedFields: string[];
}
//# sourceMappingURL=types.d.ts.map