"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bookingService = exports.BookingService = void 0;
const uuid_1 = require("uuid");
const database_1 = require("../models/database");
const queues_1 = require("../jobs/queues");
class BookingService {
    async createBooking(customerId, eventId, tickets) {
        const db = (0, database_1.getDatabase)();
        // Validate tickets
        if (!tickets || tickets <= 0) {
            throw new Error('Tickets must be a positive number');
        }
        // Check if event exists and get its details
        const eventResult = db.exec(`SELECT id, title, remaining_tickets FROM events WHERE id = ?`, [eventId]);
        if (eventResult.length === 0 || eventResult[0].values.length === 0) {
            throw new Error('Event not found');
        }
        const eventRow = eventResult[0].values[0];
        const eventTitle = eventRow[1];
        const remainingTickets = eventRow[2];
        // Check capacity
        if (tickets > remainingTickets) {
            throw new Error('Insufficient tickets available');
        }
        // Get customer email for confirmation job
        const customerResult = db.exec(`SELECT email FROM users WHERE id = ?`, [customerId]);
        if (customerResult.length === 0 || customerResult[0].values.length === 0) {
            throw new Error('Customer not found');
        }
        const customerEmail = customerResult[0].values[0][0];
        // Create booking
        const id = (0, uuid_1.v4)();
        const now = new Date().toISOString();
        db.run(`INSERT INTO bookings (id, customer_id, event_id, tickets, created_at)
       VALUES (?, ?, ?, ?, ?)`, [id, customerId, eventId, tickets, now]);
        // Reduce available tickets
        db.run(`UPDATE events SET remaining_tickets = remaining_tickets - ? WHERE id = ?`, [tickets, eventId]);
        const booking = {
            id,
            customerId,
            eventId,
            tickets,
            createdAt: new Date(now),
        };
        // Trigger booking confirmation job
        await (0, queues_1.addBookingConfirmationJob)({
            bookingId: id,
            customerEmail,
            eventTitle,
            tickets,
        });
        return booking;
    }
    async getCustomerBookings(customerId) {
        const db = (0, database_1.getDatabase)();
        const result = db.exec(`SELECT 
         b.id, 
         b.customer_id, 
         b.event_id, 
         b.tickets, 
         b.created_at,
         e.title,
         e.description,
         e.date,
         e.location,
         e.total_tickets,
         e.remaining_tickets
       FROM bookings b
       JOIN events e ON b.event_id = e.id
       WHERE b.customer_id = ? 
       ORDER BY b.created_at DESC`, [customerId]);
        if (result.length === 0 || result[0].values.length === 0) {
            return [];
        }
        return result[0].values.map(row => this.mapRowToBookingWithEvent(row));
    }
    async getBookingsByEvent(eventId) {
        const db = (0, database_1.getDatabase)();
        const result = db.exec(`SELECT id, customer_id, event_id, tickets, created_at
       FROM bookings WHERE event_id = ? ORDER BY created_at DESC`, [eventId]);
        if (result.length === 0 || result[0].values.length === 0) {
            return [];
        }
        return result[0].values.map(row => this.mapRowToBooking(row));
    }
    async getBooking(bookingId) {
        const db = (0, database_1.getDatabase)();
        const result = db.exec(`SELECT id, customer_id, event_id, tickets, created_at
       FROM bookings WHERE id = ?`, [bookingId]);
        if (result.length === 0 || result[0].values.length === 0) {
            return null;
        }
        return this.mapRowToBooking(result[0].values[0]);
    }
    mapRowToBooking(row) {
        return {
            id: row[0],
            customerId: row[1],
            eventId: row[2],
            tickets: row[3],
            createdAt: new Date(row[4]),
        };
    }
    mapRowToBookingWithEvent(row) {
        return {
            id: row[0],
            customerId: row[1],
            eventId: row[2],
            tickets: row[3],
            createdAt: new Date(row[4]),
            event: {
                id: row[2],
                title: row[5],
                description: row[6],
                date: new Date(row[7]),
                location: row[8],
                totalTickets: row[9],
                remainingTickets: row[10],
            }
        };
    }
}
exports.BookingService = BookingService;
exports.bookingService = new BookingService();
//# sourceMappingURL=bookingService.js.map