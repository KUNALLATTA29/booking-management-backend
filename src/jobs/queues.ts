import Bull from 'bull';
import { BookingConfirmationJob, EventUpdateNotificationJob } from '../models/types';

// Redis connection configuration
const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
};

// Create queue instances
export const bookingConfirmationQueue = new Bull<BookingConfirmationJob>(
  'booking-confirmation',
  { redis: redisConfig }
);

export const eventUpdateNotificationQueue = new Bull<EventUpdateNotificationJob>(
  'event-update-notification',
  { redis: redisConfig }
);

// Queue helper functions
export async function addBookingConfirmationJob(data: BookingConfirmationJob): Promise<Bull.Job<BookingConfirmationJob>> {
  return bookingConfirmationQueue.add(data);
}

export async function addEventUpdateNotificationJob(data: EventUpdateNotificationJob): Promise<Bull.Job<EventUpdateNotificationJob>> {
  return eventUpdateNotificationQueue.add(data);
}

// Close all queues (for cleanup)
export async function closeQueues(): Promise<void> {
  await bookingConfirmationQueue.close();
  await eventUpdateNotificationQueue.close();
}
