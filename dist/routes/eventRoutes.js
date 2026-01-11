"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const eventService_1 = require("../services/eventService");
const authMiddleware_1 = require("../middleware/authMiddleware");
const roleMiddleware_1 = require("../middleware/roleMiddleware");
const router = (0, express_1.Router)();
// GET /api/events - Get all events (authenticated)
router.get('/', authMiddleware_1.authenticate, async (req, res) => {
    try {
        const events = await eventService_1.eventService.getAllEvents();
        res.json(events);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal Server Error', message: 'Failed to fetch events' });
    }
});
// GET /api/events/:id - Get event by ID (authenticated)
router.get('/:id', authMiddleware_1.authenticate, async (req, res) => {
    try {
        const event = await eventService_1.eventService.getEvent(req.params.id);
        if (!event) {
            res.status(404).json({ error: 'Not Found', message: 'Event not found' });
            return;
        }
        res.json(event);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal Server Error', message: 'Failed to fetch event' });
    }
});
// POST /api/events - Create event (organizer only)
router.post('/', authMiddleware_1.authenticate, (0, roleMiddleware_1.requireRole)('organizer'), async (req, res) => {
    try {
        const eventData = req.body;
        if (!eventData.title || !eventData.description || !eventData.date ||
            !eventData.location || eventData.totalTickets === undefined) {
            res.status(400).json({
                error: 'Bad Request',
                message: 'Title, description, date, location, and totalTickets are required'
            });
            return;
        }
        if (typeof eventData.totalTickets !== 'number' || eventData.totalTickets < 0) {
            res.status(400).json({
                error: 'Bad Request',
                message: 'Total tickets must be a non-negative number'
            });
            return;
        }
        const event = await eventService_1.eventService.createEvent(req.user.userId, eventData);
        res.status(201).json(event);
    }
    catch (error) {
        if (error instanceof Error && error.message.includes('Missing required fields')) {
            res.status(400).json({ error: 'Bad Request', message: error.message });
            return;
        }
        res.status(500).json({ error: 'Internal Server Error', message: 'Failed to create event' });
    }
});
// PUT /api/events/:id - Update event (organizer only, owner)
router.put('/:id', authMiddleware_1.authenticate, (0, roleMiddleware_1.requireRole)('organizer'), async (req, res) => {
    try {
        const eventData = req.body;
        const event = await eventService_1.eventService.updateEvent(req.params.id, req.user.userId, eventData);
        res.json(event);
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === 'Event not found') {
                res.status(404).json({ error: 'Not Found', message: error.message });
                return;
            }
            if (error.message === 'Not authorized to update this event') {
                res.status(403).json({ error: 'Forbidden', message: error.message });
                return;
            }
        }
        res.status(500).json({ error: 'Internal Server Error', message: 'Failed to update event' });
    }
});
// DELETE /api/events/:id - Delete event (organizer only, owner)
router.delete('/:id', authMiddleware_1.authenticate, (0, roleMiddleware_1.requireRole)('organizer'), async (req, res) => {
    try {
        await eventService_1.eventService.deleteEvent(req.params.id, req.user.userId);
        res.json({ message: 'Event deleted successfully' });
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === 'Event not found') {
                res.status(404).json({ error: 'Not Found', message: error.message });
                return;
            }
            if (error.message === 'Not authorized to delete this event') {
                res.status(403).json({ error: 'Forbidden', message: error.message });
                return;
            }
        }
        res.status(500).json({ error: 'Internal Server Error', message: 'Failed to delete event' });
    }
});
exports.default = router;
//# sourceMappingURL=eventRoutes.js.map