import express, { Request, Response, NextFunction } from 'express';
import { initializeDatabase } from './models/database';
import { initializeWorkers } from './jobs/workers';
import authRoutes from './routes/authRoutes';
import eventRoutes from './routes/eventRoutes';
import bookingRoutes from './routes/bookingRoutes';

// Error response interface
interface ErrorResponse {
  error: string;
  message: string;
}

// Create Express application
const app = express();

// JSON middleware
app.use(express.json());

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Global error handler
app.use((err: Error, _req: Request, res: Response<ErrorResponse>, _next: NextFunction) => {
  console.error('[Error]', err.message);
  
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message || 'An unexpected error occurred'
  });
});

// Server startup
const PORT = process.env.PORT || 3000;

async function startServer(): Promise<void> {
  try {
    // Initialize database
    await initializeDatabase();
    console.log('[Database] Initialized successfully');

    // Initialize job processors
    initializeWorkers();

    // Start server
    app.listen(PORT, () => {
      console.log(`[Server] Running on port ${PORT}`);
    });
  } catch (error) {
    console.error('[Server] Failed to start:', error);
    process.exit(1);
  }
}

// Start the server
startServer();

// Export app for testing
export { app };
