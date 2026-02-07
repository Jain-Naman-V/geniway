/**
 * @fileoverview Express Server Entry Point for GeniWay Ticket Tracker API.
 * Configures middleware, routes, and error handlers.
 * Starts the HTTP server on the configured port.
 * @module index
 */

import express from 'express';
import cors from 'cors';
import ticketRoutes from './routes/ticketRoutes.js';

/**
 * Express application instance.
 * @type {express.Application}
 */
const app = express();

/**
 * Server port - uses PORT environment variable or defaults to 3001.
 * @type {string | number}
 */
const PORT = process.env.PORT || 3001;

/**
 * CORS Configuration Middleware.
 * Allows requests from frontend development servers.
 * @description
 * - Allowed origins: localhost:5173 (Vite), localhost:3000 (CRA)
 * - Allowed methods: GET, POST, PATCH, DELETE
 * - Allowed headers: Content-Type
 */
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type'],
}));

/**
 * JSON Body Parser Middleware.
 * Parses incoming JSON request bodies.
 */
app.use(express.json());

/**
 * Request Logging Middleware.
 * Logs all incoming requests with timestamp, method, and path.
 * 
 * @param {express.Request} req - Express request object
 * @param {express.Response} res - Express response object
 * @param {express.NextFunction} next - Next middleware function
 * @returns {void}
 */
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.path}`);
    next();
});

/**
 * Health Check Endpoint.
 * Returns server status, current timestamp, and version.
 * Used for monitoring and load balancer health checks.
 * 
 * @route GET /api/health
 * @returns {Object} Health status response
 * @returns {string} response.status - "healthy" if server is running
 * @returns {string} response.timestamp - Current ISO 8601 timestamp
 * @returns {string} response.version - API version number
 * 
 * @example
 * // Response:
 * // {
 * //   "status": "healthy",
 * //   "timestamp": "2026-02-07T06:10:50.000Z",
 * //   "version": "1.0.0"
 * // }
 */
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

/**
 * Ticket API Routes.
 * All ticket CRUD operations are handled under /api/tickets.
 * @see module:routes/ticketRoutes
 */
app.use('/api/tickets', ticketRoutes);

/**
 * 404 Not Found Handler.
 * Catches all requests that don't match defined routes.
 * 
 * @param {express.Request} req - Express request object
 * @param {express.Response} res - Express response object
 * @returns {void} Sends 404 JSON response
 */
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

/**
 * Global Error Handler Middleware.
 * Catches unhandled errors and returns 500 response.
 * Logs error details to console for debugging.
 * 
 * @param {Error} err - The error that was thrown
 * @param {express.Request} req - Express request object
 * @param {express.Response} res - Express response object
 * @param {express.NextFunction} next - Next middleware function
 * @returns {void} Sends 500 JSON response
 */
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

/**
 * Starts the Express HTTP server.
 * Listens on the configured PORT and logs startup information.
 */
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════╗
║   🎫 GeniWay Ticket Tracker API Server     ║
╠════════════════════════════════════════════╣
║   Server running on: http://localhost:${PORT}  ║
║   Health check: /api/health                ║
║   Tickets API: /api/tickets                ║
╚════════════════════════════════════════════╝
  `);
});
