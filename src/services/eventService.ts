import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../models/database';
import { Event, CreateEventDTO, UpdateEventDTO } from '../models/types';
import { addEventUpdateNotificationJob } from '../jobs/queues';

export class EventService {
  async createEvent(organizerId: string, eventData: CreateEventDTO): Promise<Event> {
    const db = getDatabase();

    // Validate required fields
    if (!eventData.title || !eventData.description || !eventData.date || 
        !eventData.location || eventData.totalTickets === undefined) {
      throw new Error('Missing required fields: title, description, date, location, and totalTickets are required');
    }

    if (eventData.totalTickets < 0) {
      throw new Error('Total tickets must be a non-negative number');
    }

    const id = uuidv4();
    const now = new Date().toISOString();

    db.run(
      `INSERT INTO events (id, organizer_id, title, description, date, location, total_tickets, remaining_tickets, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, organizerId, eventData.title, eventData.description, eventData.date, 
       eventData.location, eventData.totalTickets, eventData.totalTickets, now, now]
    );

    return {
      id,
      organizerId,
      title: eventData.title,
      description: eventData.description,
      date: new Date(eventData.date),
      location: eventData.location,
      totalTickets: eventData.totalTickets,
      remainingTickets: eventData.totalTickets,
      createdAt: new Date(now),
      updatedAt: new Date(now),
    };
  }


  async updateEvent(eventId: string, organizerId: string, eventData: UpdateEventDTO): Promise<Event> {
    const db = getDatabase();

    // Check if event exists
    const existing = await this.getEvent(eventId);
    if (!existing) {
      throw new Error('Event not found');
    }

    // Check ownership
    if (existing.organizerId !== organizerId) {
      throw new Error('Not authorized to update this event');
    }

    const updatedFields: string[] = [];
    const updates: string[] = [];
    const values: (string | number)[] = [];

    if (eventData.title !== undefined) {
      updates.push('title = ?');
      values.push(eventData.title);
      updatedFields.push('title');
    }
    if (eventData.description !== undefined) {
      updates.push('description = ?');
      values.push(eventData.description);
      updatedFields.push('description');
    }
    if (eventData.date !== undefined) {
      updates.push('date = ?');
      values.push(eventData.date);
      updatedFields.push('date');
    }
    if (eventData.location !== undefined) {
      updates.push('location = ?');
      values.push(eventData.location);
      updatedFields.push('location');
    }
    if (eventData.totalTickets !== undefined) {
      // Adjust remaining tickets proportionally
      const ticketDiff = eventData.totalTickets - existing.totalTickets;
      updates.push('total_tickets = ?');
      updates.push('remaining_tickets = remaining_tickets + ?');
      values.push(eventData.totalTickets);
      values.push(ticketDiff);
      updatedFields.push('totalTickets');
    }

    if (updates.length === 0) {
      return existing;
    }

    const now = new Date().toISOString();
    updates.push('updated_at = ?');
    values.push(now);
    values.push(eventId);

    db.run(
      `UPDATE events SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    // Trigger event update notification
    await addEventUpdateNotificationJob({
      eventId,
      eventTitle: eventData.title || existing.title,
      updatedFields,
    });

    return this.getEvent(eventId) as Promise<Event>;
  }


  async deleteEvent(eventId: string, organizerId: string): Promise<void> {
    const db = getDatabase();

    // Check if event exists
    const existing = await this.getEvent(eventId);
    if (!existing) {
      throw new Error('Event not found');
    }

    // Check ownership
    if (existing.organizerId !== organizerId) {
      throw new Error('Not authorized to delete this event');
    }

    db.run(`DELETE FROM events WHERE id = ?`, [eventId]);
  }

  async getEvent(eventId: string): Promise<Event | null> {
    const db = getDatabase();

    const result = db.exec(
      `SELECT id, organizer_id, title, description, date, location, total_tickets, remaining_tickets, created_at, updated_at
       FROM events WHERE id = ?`,
      [eventId]
    );

    if (result.length === 0 || result[0].values.length === 0) {
      return null;
    }

    const row = result[0].values[0];
    return this.mapRowToEvent(row);
  }

  async getAllEvents(): Promise<Event[]> {
    const db = getDatabase();

    const result = db.exec(
      `SELECT id, organizer_id, title, description, date, location, total_tickets, remaining_tickets, created_at, updated_at
       FROM events ORDER BY date ASC`
    );

    if (result.length === 0 || result[0].values.length === 0) {
      return [];
    }

    return result[0].values.map(row => this.mapRowToEvent(row));
  }

  private mapRowToEvent(row: unknown[]): Event {
    return {
      id: row[0] as string,
      organizerId: row[1] as string,
      title: row[2] as string,
      description: row[3] as string,
      date: new Date(row[4] as string),
      location: row[5] as string,
      totalTickets: row[6] as number,
      remainingTickets: row[7] as number,
      createdAt: new Date(row[8] as string),
      updatedAt: new Date(row[9] as string),
    };
  }
}

export const eventService = new EventService();
