import { Job } from 'bull';
import { BookingConfirmationJob, EventUpdateNotificationJob } from '../models/types';
/**
 * Process booking confirmation jobs
 * Logs confirmation message with booking details (customer email, event title, ticket count)
 * Requirements: 5.1, 5.2, 5.3
 */
export declare function processBookingConfirmation(job: Job<BookingConfirmationJob>): void;
/**
 * Process event update notification jobs
 * Fetches all bookings for the updated event and logs notification for each affected customer
 * Requirements: 6.1, 6.2, 6.3, 6.4
 */
export declare function processEventUpdateNotification(job: Job<EventUpdateNotificationJob>): Promise<void>;
/**
 * Initialize all job processors
 * Registers the worker functions with their respective queues
 */
export declare function initializeWorkers(): void;
//# sourceMappingURL=workers.d.ts.map