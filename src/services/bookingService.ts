import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../models/database';
import { Booking, BookingWithEvent } from '../models/types';
import { addBookingConfirmationJob } from '../jobs/queues';

export interface CreateBookingDTO {
  eventId: string;
  tickets: number;
}

export class BookingService {
  async createBooking(customerId: string, eventId: string, tickets: number): Promise<Booking> {
    const db = getDatabase();

    // Validate tickets
    if (!tickets || tickets <= 0) {
      throw new Error('Tickets must be a positive number');
    }

    // Check if event exists and get its details
    const eventResult = db.exec(
      `SELECT id, title, remaining_tickets FROM events WHERE id = ?`,
      [eventId]
    );

    if (eventResult.length === 0 || eventResult[0].values.length === 0) {
      throw new Error('Event not found');
    }

    const eventRow = eventResult[0].values[0];
    const eventTitle = eventRow[1] as string;
    const remainingTickets = eventRow[2] as number;

    // Check capacity
    if (tickets > remainingTickets) {
      throw new Error('Insufficient tickets available');
    }

    // Get customer email for confirmation job
    const customerResult = db.exec(
      `SELECT email FROM users WHERE id = ?`,
      [customerId]
    );

    if (customerResult.length === 0 || customerResult[0].values.length === 0) {
      throw new Error('Customer not found');
    }

    const customerEmail = customerResult[0].values[0][0] as string;

    // Create booking
    const id = uuidv4();
    const now = new Date().toISOString();

    db.run(
      `INSERT INTO bookings (id, customer_id, event_id, tickets, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [id, customerId, eventId, tickets, now]
    );

    // Reduce available tickets
    db.run(
      `UPDATE events SET remaining_tickets = remaining_tickets - ? WHERE id = ?`,
      [tickets, eventId]
    );

    const booking: Booking = {
      id,
      customerId,
      eventId,
      tickets,
      createdAt: new Date(now),
    };

    // Trigger booking confirmation job
    await addBookingConfirmationJob({
      bookingId: id,
      customerEmail,
      eventTitle,
      tickets,
    });

    return booking;
  }

  async getCustomerBookings(customerId: string): Promise<BookingWithEvent[]> {
    const db = getDatabase();

    const result = db.exec(
      `SELECT 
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
       ORDER BY b.created_at DESC`,
      [customerId]
    );

    if (result.length === 0 || result[0].values.length === 0) {
      return [];
    }

    return result[0].values.map(row => this.mapRowToBookingWithEvent(row));
  }

  async getBookingsByEvent(eventId: string): Promise<Booking[]> {
    const db = getDatabase();

    const result = db.exec(
      `SELECT id, customer_id, event_id, tickets, created_at
       FROM bookings WHERE event_id = ? ORDER BY created_at DESC`,
      [eventId]
    );

    if (result.length === 0 || result[0].values.length === 0) {
      return [];
    }

    return result[0].values.map(row => this.mapRowToBooking(row));
  }

  async getBooking(bookingId: string): Promise<Booking | null> {
    const db = getDatabase();

    const result = db.exec(
      `SELECT id, customer_id, event_id, tickets, created_at
       FROM bookings WHERE id = ?`,
      [bookingId]
    );

    if (result.length === 0 || result[0].values.length === 0) {
      return null;
    }

    return this.mapRowToBooking(result[0].values[0]);
  }

  private mapRowToBooking(row: unknown[]): Booking {
    return {
      id: row[0] as string,
      customerId: row[1] as string,
      eventId: row[2] as string,
      tickets: row[3] as number,
      createdAt: new Date(row[4] as string),
    };
  }

  private mapRowToBookingWithEvent(row: unknown[]): BookingWithEvent {
    return {
      id: row[0] as string,
      customerId: row[1] as string,
      eventId: row[2] as string,
      tickets: row[3] as number,
      createdAt: new Date(row[4] as string),
      event: {
        id: row[2] as string,
        title: row[5] as string,
        description: row[6] as string,
        date: new Date(row[7] as string),
        location: row[8] as string,
        totalTickets: row[9] as number,
        remainingTickets: row[10] as number,
      }
    };
  }
}

export const bookingService = new BookingService();
