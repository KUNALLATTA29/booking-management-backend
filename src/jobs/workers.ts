import { Job } from 'bull';
import { bookingConfirmationQueue, eventUpdateNotificationQueue } from './queues';
import { BookingConfirmationJob, EventUpdateNotificationJob } from '../models/types';
import { getDatabase } from '../models/database';

/**
 * Process booking confirmation jobs
 * Logs confirmation message with booking details (customer email, event title, ticket count)
 * Requirements: 5.1, 5.2, 5.3
 */
export function processBookingConfirmation(job: Job<BookingConfirmationJob>): void {
  const { bookingId, customerEmail, eventTitle, tickets } = job.data;
  
  console.log(
    `[Booking Confirmation] Sending confirmation email to ${customerEmail} ` +
    `for booking ${bookingId}: ${tickets} ticket(s) for "${eventTitle}"`
  );
}

/**
 * Process event update notification jobs
 * Fetches all bookings for the updated event and logs notification for each affected customer
 * Requirements: 6.1, 6.2, 6.3, 6.4
 */
export async function processEventUpdateNotification(job: Job<EventUpdateNotificationJob>): Promise<void> {
  const { eventId, eventTitle, updatedFields } = job.data;
  
  const db = getDatabase();
  
  // Fetch all bookings for this event with customer emails
  const result = db.exec(
    `SELECT b.id, b.customer_id, u.email 
     FROM bookings b 
     JOIN users u ON b.customer_id = u.id 
     WHERE b.event_id = ?`,
    [eventId]
  );
  
  if (result.length === 0 || result[0].values.length === 0) {
    console.log(
      `[Event Update Notification] No bookings found for event "${eventTitle}" (${eventId}). ` +
      `No notifications to send.`
    );
    return;
  }
  
  const bookings = result[0].values;
  const fieldsUpdated = updatedFields.join(', ');
  
  console.log(
    `[Event Update Notification] Event "${eventTitle}" (${eventId}) updated. ` +
    `Fields changed: ${fieldsUpdated}. Notifying ${bookings.length} customer(s).`
  );
  
  // Log notification for each affected customer
  for (const booking of bookings) {
    const customerEmail = booking[2] as string;
    console.log(
      `[Event Update Notification] Sending notification to ${customerEmail} ` +
      `about updates to event "${eventTitle}"`
    );
  }
}

/**
 * Initialize all job processors
 * Registers the worker functions with their respective queues
 */
export function initializeWorkers(): void {
  // Register booking confirmation processor
  bookingConfirmationQueue.process(async (job: Job<BookingConfirmationJob>) => {
    processBookingConfirmation(job);
  });
  
  // Register event update notification processor
  eventUpdateNotificationQueue.process(async (job: Job<EventUpdateNotificationJob>) => {
    await processEventUpdateNotification(job);
  });
  
  console.log('[Workers] Job processors initialized');
}
