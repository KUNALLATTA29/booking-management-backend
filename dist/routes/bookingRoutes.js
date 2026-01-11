"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bookingService_1 = require("../services/bookingService");
const authMiddleware_1 = require("../middleware/authMiddleware");
const roleMiddleware_1 = require("../middleware/roleMiddleware");
const router = (0, express_1.Router)();
// POST /api/bookings - Create booking (customer only)
router.post('/', authMiddleware_1.authenticate, (0, roleMiddleware_1.requireRole)('customer'), async (req, res) => {
    try {
        const { eventId, tickets } = req.body;
        if (!eventId) {
            res.status(400).json({
                error: 'Bad Request',
                message: 'Event ID is required'
            });
            return;
        }
        if (!tickets || typeof tickets !== 'number' || tickets <= 0) {
            res.status(400).json({
                error: 'Bad Request',
                message: 'Tickets must be a positive number'
            });
            return;
        }
        const booking = await bookingService_1.bookingService.createBooking(req.user.userId, eventId, tickets);
        res.status(201).json(booking);
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === 'Event not found') {
                res.status(404).json({ error: 'Not Found', message: error.message });
                return;
            }
            if (error.message === 'Insufficient tickets available') {
                res.status(409).json({ error: 'Conflict', message: error.message });
                return;
            }
            if (error.message === 'Tickets must be a positive number') {
                res.status(400).json({ error: 'Bad Request', message: error.message });
                return;
            }
        }
        res.status(500).json({ error: 'Internal Server Error', message: 'Failed to create booking' });
    }
});
// GET /api/bookings - Get customer's bookings (customer only)
router.get('/', authMiddleware_1.authenticate, (0, roleMiddleware_1.requireRole)('customer'), async (req, res) => {
    try {
        const bookings = await bookingService_1.bookingService.getCustomerBookings(req.user.userId);
        res.json(bookings);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal Server Error', message: 'Failed to fetch bookings' });
    }
});
exports.default = router;
//# sourceMappingURL=bookingRoutes.js.map