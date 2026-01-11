"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const express_1 = __importDefault(require("express"));
const database_1 = require("./models/database");
const workers_1 = require("./jobs/workers");
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const eventRoutes_1 = __importDefault(require("./routes/eventRoutes"));
const bookingRoutes_1 = __importDefault(require("./routes/bookingRoutes"));
// Create Express application
const app = (0, express_1.default)();
exports.app = app;
// JSON middleware
app.use(express_1.default.json());
// Mount routers
app.use('/api/auth', authRoutes_1.default);
app.use('/api/events', eventRoutes_1.default);
app.use('/api/bookings', bookingRoutes_1.default);
// Health check endpoint
app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
});
// Global error handler
app.use((err, _req, res, _next) => {
    console.error('[Error]', err.message);
    res.status(500).json({
        error: 'Internal Server Error',
        message: err.message || 'An unexpected error occurred'
    });
});
// Server startup
const PORT = process.env.PORT || 3000;
async function startServer() {
    try {
        // Initialize database
        await (0, database_1.initializeDatabase)();
        console.log('[Database] Initialized successfully');
        // Initialize job processors
        (0, workers_1.initializeWorkers)();
        // Start server
        app.listen(PORT, () => {
            console.log(`[Server] Running on port ${PORT}`);
        });
    }
    catch (error) {
        console.error('[Server] Failed to start:', error);
        process.exit(1);
    }
}
// Start the server
startServer();
//# sourceMappingURL=index.js.map