import Bull from 'bull';
import { BookingConfirmationJob, EventUpdateNotificationJob } from '../models/types';
export declare const bookingConfirmationQueue: Bull.Queue<BookingConfirmationJob>;
export declare const eventUpdateNotificationQueue: Bull.Queue<EventUpdateNotificationJob>;
export declare function addBookingConfirmationJob(data: BookingConfirmationJob): Promise<Bull.Job<BookingConfirmationJob>>;
export declare function addEventUpdateNotificationJob(data: EventUpdateNotificationJob): Promise<Bull.Job<EventUpdateNotificationJob>>;
export declare function closeQueues(): Promise<void>;
//# sourceMappingURL=queues.d.ts.map