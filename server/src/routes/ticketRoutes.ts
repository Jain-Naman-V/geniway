/**
 * @fileoverview Express Router configuration for ticket API endpoints.
 * Defines all REST API routes and maps them to controller functions.
 * All routes are prefixed with /api/tickets when mounted in the main app.
 * @module routes/ticketRoutes
 */

import { Router } from 'express';
import * as ticketController from '../controllers/ticketController.js';

/**
 * Express Router instance for ticket-related endpoints.
 * @type {Router}
 */
const router = Router();

/**
 * @route GET /api/tickets
 * @description Retrieves all support tickets, sorted by creation date (newest first)
 * @access Public
 * @returns {Ticket[]} 200 - Array of ticket objects
 * @returns {Object} 500 - Server error
 */
router.get('/', ticketController.getAllTickets);

/**
 * @route GET /api/tickets/:id
 * @description Retrieves a single ticket by its unique ID
 * @param {string} id.path.required - Ticket ID (e.g., TKT-001)
 * @access Public
 * @returns {Ticket} 200 - The requested ticket object
 * @returns {Object} 404 - Ticket not found error
 * @returns {Object} 500 - Server error
 */
router.get('/:id', ticketController.getTicketById);

/**
 * @route POST /api/tickets
 * @description Creates a new support ticket
 * @param {CreateTicketDTO} body.required - Ticket creation data
 * @param {string} body.customerName.required - Customer's full name
 * @param {string} body.customerEmail.required - Valid email address
 * @param {string} body.subject.required - Brief issue summary
 * @param {string} body.description.required - Detailed description
 * @param {string} body.priority.required - Priority: LOW, MEDIUM, or HIGH
 * @access Public
 * @returns {Ticket} 201 - The newly created ticket
 * @returns {Object} 400 - Validation error with details
 * @returns {Object} 500 - Server error
 */
router.post('/', ticketController.createTicket);

/**
 * @route PATCH /api/tickets/:id
 * @description Updates a ticket's status and/or priority
 * @param {string} id.path.required - Ticket ID to update
 * @param {UpdateTicketDTO} body.required - Update data
 * @param {string} [body.status] - New status: OPEN, IN_PROGRESS, or RESOLVED (optional)
 * @param {string} [body.priority] - New priority: LOW, MEDIUM, or HIGH (optional)
 * @access Public
 * @returns {Ticket} 200 - The updated ticket
 * @returns {Object} 400 - Invalid status/priority or transition error
 * @returns {Object} 404 - Ticket not found error
 * @returns {Object} 500 - Server error
 */
router.patch('/:id', ticketController.updateTicket);

/**
 * @route DELETE /api/tickets/:id
 * @description Permanently deletes a ticket
 * @param {string} id.path.required - Ticket ID to delete
 * @access Public
 * @returns {void} 204 - Successfully deleted (no content)
 * @returns {Object} 404 - Ticket not found error
 * @returns {Object} 500 - Server error
 */
router.delete('/:id', ticketController.deleteTicket);

export default router;
