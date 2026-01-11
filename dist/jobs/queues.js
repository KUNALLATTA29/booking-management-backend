"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventUpdateNotificationQueue = exports.bookingConfirmationQueue = void 0;
exports.addBookingConfirmationJob = addBookingConfirmationJob;
exports.addEventUpdateNotificationJob = addEventUpdateNotificationJob;
exports.closeQueues = closeQueues;
const bull_1 = __importDefault(require("bull"));
// Redis connection configuration
const redisConfig = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
};
// Create queue instances
exports.bookingConfirmationQueue = new bull_1.default('booking-confirmation', { redis: redisConfig });
exports.eventUpdateNotificationQueue = new bull_1.default('event-update-notification', { redis: redisConfig });
// Queue helper functions
async function addBookingConfirmationJob(data) {
    return exports.bookingConfirmationQueue.add(data);
}
async function addEventUpdateNotificationJob(data) {
    return exports.eventUpdateNotificationQueue.add(data);
}
// Close all queues (for cleanup)
async function closeQueues() {
    await exports.bookingConfirmationQueue.close();
    await exports.eventUpdateNotificationQueue.close();
}
//# sourceMappingURL=queues.js.map