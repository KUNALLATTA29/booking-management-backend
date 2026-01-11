import { Router, Response } from 'express';
import { eventService } from '../services/eventService';
import { authenticate, AuthenticatedRequest } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/roleMiddleware';
import { CreateEventDTO, UpdateEventDTO } from '../models/types';

const router = Router();

// GET /api/events - Get all events (authenticated)
router.get('/', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const events = await eventService.getAllEvents();
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to fetch events' });
  }
});

// GET /api/events/:id - Get event by ID (authenticated)
router.get('/:id', authenticate, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const event = await eventService.getEvent(req.params.id);
    if (!event) {
      res.status(404).json({ error: 'Not Found', message: 'Event not found' });
      return;
    }
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to fetch event' });
  }
});

// POST /api/events - Create event (organizer only)
router.post(
  '/',
  authenticate,
  requireRole('organizer'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const eventData: CreateEventDTO = req.body;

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


      const event = await eventService.createEvent(req.user!.userId, eventData);
      res.status(201).json(event);
    } catch (error) {
      if (error instanceof Error && error.message.includes('Missing required fields')) {
        res.status(400).json({ error: 'Bad Request', message: error.message });
        return;
      }
      res.status(500).json({ error: 'Internal Server Error', message: 'Failed to create event' });
    }
  }
);

// PUT /api/events/:id - Update event (organizer only, owner)
router.put(
  '/:id',
  authenticate,
  requireRole('organizer'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const eventData: UpdateEventDTO = req.body;
      const event = await eventService.updateEvent(req.params.id, req.user!.userId, eventData);
      res.json(event);
    } catch (error) {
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
  }
);

// DELETE /api/events/:id - Delete event (organizer only, owner)
router.delete(
  '/:id',
  authenticate,
  requireRole('organizer'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      await eventService.deleteEvent(req.params.id, req.user!.userId);
      res.json({ message: 'Event deleted successfully' });
    } catch (error) {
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
  }
);

export default router;
