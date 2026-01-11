import { Router, Response } from 'express';
import { bookingService, CreateBookingDTO } from '../services/bookingService';
import { authenticate, AuthenticatedRequest } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/roleMiddleware';

const router = Router();

// POST /api/bookings - Create booking (customer only)
router.post(
  '/',
  authenticate,
  requireRole('customer'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { eventId, tickets } = req.body as CreateBookingDTO;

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

      const booking = await bookingService.createBooking(
        req.user!.userId,
        eventId,
        tickets
      );
      res.status(201).json(booking);
    } catch (error) {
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
  }
);

// GET /api/bookings - Get customer's bookings (customer only)
router.get(
  '/',
  authenticate,
  requireRole('customer'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const bookings = await bookingService.getCustomerBookings(req.user!.userId);
      res.json(bookings);
    } catch (error) {
      res.status(500).json({ error: 'Internal Server Error', message: 'Failed to fetch bookings' });
    }
  }
);

export default router;
