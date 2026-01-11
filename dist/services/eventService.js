"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventService = exports.EventService = void 0;
const uuid_1 = require("uuid");
const database_1 = require("../models/database");
const queues_1 = require("../jobs/queues");
class EventService {
    async createEvent(organizerId, eventData) {
        const db = (0, database_1.getDatabase)();
        // Validate required fields
        if (!eventData.title || !eventData.description || !eventData.date ||
            !eventData.location || eventData.totalTickets === undefined) {
            throw new Error('Missing required fields: title, description, date, location, and totalTickets are required');
        }
        if (eventData.totalTickets < 0) {
            throw new Error('Total tickets must be a non-negative number');
        }
        const id = (0, uuid_1.v4)();
        const now = new Date().toISOString();
        db.run(`INSERT INTO events (id, organizer_id, title, description, date, location, total_tickets, remaining_tickets, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [id, organizerId, eventData.title, eventData.description, eventData.date,
            eventData.location, eventData.totalTickets, eventData.totalTickets, now, now]);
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
    async updateEvent(eventId, organizerId, eventData) {
        const db = (0, database_1.getDatabase)();
        // Check if event exists
        const existing = await this.getEvent(eventId);
        if (!existing) {
            throw new Error('Event not found');
        }
        // Check ownership
        if (existing.organizerId !== organizerId) {
            throw new Error('Not authorized to update this event');
        }
        const updatedFields = [];
        const updates = [];
        const values = [];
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
        db.run(`UPDATE events SET ${updates.join(', ')} WHERE id = ?`, values);
        // Trigger event update notification
        await (0, queues_1.addEventUpdateNotificationJob)({
            eventId,
            eventTitle: eventData.title || existing.title,
            updatedFields,
        });
        return this.getEvent(eventId);
    }
    async deleteEvent(eventId, organizerId) {
        const db = (0, database_1.getDatabase)();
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
    async getEvent(eventId) {
        const db = (0, database_1.getDatabase)();
        const result = db.exec(`SELECT id, organizer_id, title, description, date, location, total_tickets, remaining_tickets, created_at, updated_at
       FROM events WHERE id = ?`, [eventId]);
        if (result.length === 0 || result[0].values.length === 0) {
            return null;
        }
        const row = result[0].values[0];
        return this.mapRowToEvent(row);
    }
    async getAllEvents() {
        const db = (0, database_1.getDatabase)();
        const result = db.exec(`SELECT id, organizer_id, title, description, date, location, total_tickets, remaining_tickets, created_at, updated_at
       FROM events ORDER BY date ASC`);
        if (result.length === 0 || result[0].values.length === 0) {
            return [];
        }
        return result[0].values.map(row => this.mapRowToEvent(row));
    }
    mapRowToEvent(row) {
        return {
            id: row[0],
            organizerId: row[1],
            title: row[2],
            description: row[3],
            date: new Date(row[4]),
            location: row[5],
            totalTickets: row[6],
            remainingTickets: row[7],
            createdAt: new Date(row[8]),
            updatedAt: new Date(row[9]),
        };
    }
}
exports.EventService = EventService;
exports.eventService = new EventService();
//# sourceMappingURL=eventService.js.map