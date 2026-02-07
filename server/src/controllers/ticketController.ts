/**
 * @fileoverview Ticket Controller - HTTP request handlers for ticket API endpoints.
 * Handles request validation, response formatting, and error handling.
 * Acts as the interface between HTTP requests and the ticket service layer.
 * @module controllers/ticketController
 */

import { Request, Response } from 'express';
import * as ticketService from '../services/ticketService.js';
import { CreateTicketDTO, UpdateTicketDTO, Priority } from '../types/ticket.js';

/** Valid priority values for input validation */
const VALID_PRIORITIES: Priority[] = ['LOW', 'MEDIUM', 'HIGH'];

/** Valid status values for input validation */
const VALID_STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];

/**
 * Handles GET /api/tickets - Retrieves all tickets.
 * Returns tickets sorted by creation date (newest first).
 * 
 * @function getAllTickets
 * @param {Request} req - Express request object (no parameters required)
 * @param {Response} res - Express response object
 * @returns {void} Sends JSON response with array of tickets
 * 
 * @example
 * // Success Response (200):
 * // [
 * //   { "id": "TKT-003", "subject": "...", ... },
 * //   { "id": "TKT-002", "subject": "...", ... }
 * // ]
 * 
 * // Error Response (500):
 * // { "error": "Failed to fetch tickets" }
 */
export function getAllTickets(req: Request, res: Response): void {
    try {
        const tickets = ticketService.getAllTickets();
        res.json(tickets);
    } catch (error) {
        console.error('Error fetching tickets:', error);
        res.status(500).json({ error: 'Failed to fetch tickets' });
    }
}

/**
 * Handles GET /api/tickets/:id - Retrieves a single ticket by ID.
 * 
 * @function getTicketById
 * @param {Request} req - Express request object with id parameter
 * @param {string} req.params.id - The ticket ID to retrieve (e.g., "TKT-001")
 * @param {Response} res - Express response object
 * @returns {void} Sends JSON response with ticket or error
 * 
 * @example
 * // Request: GET /api/tickets/TKT-001
 * 
 * // Success Response (200):
 * // { "id": "TKT-001", "subject": "Login Issue", ... }
 * 
 * // Not Found Response (404):
 * // { "error": "Ticket TKT-001 not found" }
 */
export function getTicketById(req: Request, res: Response): void {
    try {
        const { id } = req.params;
        const ticket = ticketService.getTicketById(id);

        if (!ticket) {
            res.status(404).json({ error: `Ticket ${id} not found` });
            return;
        }

        res.json(ticket);
    } catch (error) {
        console.error('Error fetching ticket:', error);
        res.status(500).json({ error: 'Failed to fetch ticket' });
    }
}

/**
 * Handles POST /api/tickets - Creates a new support ticket.
 * Validates all required fields and email format before creation.
 * Auto-generates ticket ID, sets status to OPEN, and adds timestamps.
 * 
 * @function createTicket
 * @param {Request} req - Express request object with ticket data in body
 * @param {Object} req.body - Request body containing ticket data
 * @param {string} req.body.customerName - Customer's full name (required)
 * @param {string} req.body.customerEmail - Valid email address (required)
 * @param {string} req.body.subject - Issue summary (required)
 * @param {string} req.body.description - Detailed description (required)
 * @param {Priority} req.body.priority - Priority level: LOW/MEDIUM/HIGH (required)
 * @param {Response} res - Express response object
 * @returns {void} Sends JSON response with created ticket or validation errors
 * 
 * @example
 * // Request Body:
 * // {
 * //   "customerName": "John Doe",
 * //   "customerEmail": "john@example.com",
 * //   "subject": "Login Issue",
 * //   "description": "Cannot access account",
 * //   "priority": "HIGH"
 * // }
 * 
 * // Success Response (201):
 * // { "id": "TKT-004", "status": "OPEN", ... }
 * 
 * // Validation Error Response (400):
 * // { "error": "Validation failed", "details": ["Customer name is required"] }
 */
export function createTicket(req: Request, res: Response): void {
    try {
        const { customerName, customerEmail, subject, description, priority } = req.body;

        // Validation
        const errors: string[] = [];

        if (!customerName || typeof customerName !== 'string' || customerName.trim() === '') {
            errors.push('Customer name is required');
        }

        if (!customerEmail || typeof customerEmail !== 'string') {
            errors.push('Customer email is required');
        } else if (!isValidEmail(customerEmail)) {
            errors.push('Invalid email format');
        }

        if (!subject || typeof subject !== 'string' || subject.trim() === '') {
            errors.push('Subject is required');
        }

        if (!description || typeof description !== 'string' || description.trim() === '') {
            errors.push('Description is required');
        }

        if (!priority || !VALID_PRIORITIES.includes(priority)) {
            errors.push(`Priority must be one of: ${VALID_PRIORITIES.join(', ')}`);
        }

        if (errors.length > 0) {
            res.status(400).json({ error: 'Validation failed', details: errors });
            return;
        }

        const dto: CreateTicketDTO = {
            customerName: customerName.trim(),
            customerEmail: customerEmail.trim().toLowerCase(),
            subject: subject.trim(),
            description: description.trim(),
            priority,
        };

        const ticket = ticketService.createTicket(dto);
        res.status(201).json(ticket);
    } catch (error) {
        console.error('Error creating ticket:', error);
        res.status(500).json({ error: 'Failed to create ticket' });
    }
}

/**
 * Handles PATCH /api/tickets/:id - Updates a ticket's status and/or priority.
 * Validates the inputs and ensures status transitions are allowed.
 * Valid status transitions: OPEN → IN_PROGRESS → RESOLVED
 * Priority can be changed freely to LOW, MEDIUM, or HIGH.
 * 
 * @function updateTicket
 * @param {Request} req - Express request object with id and update fields
 * @param {string} req.params.id - The ticket ID to update (e.g., "TKT-001")
 * @param {Object} req.body - Request body containing fields to update
 * @param {Status} [req.body.status] - New status: OPEN/IN_PROGRESS/RESOLVED (optional)
 * @param {Priority} [req.body.priority] - New priority: LOW/MEDIUM/HIGH (optional)
 * @param {Response} res - Express response object
 * @returns {void} Sends JSON response with updated ticket or error
 * 
 * @example
 * // Request: PATCH /api/tickets/TKT-001
 * // Body: { "status": "IN_PROGRESS" }
 * 
 * @example
 * // Request: PATCH /api/tickets/TKT-001
 * // Body: { "priority": "HIGH" }
 * 
 * @example
 * // Request: PATCH /api/tickets/TKT-001
 * // Body: { "status": "IN_PROGRESS", "priority": "HIGH" }
 */
export function updateTicket(req: Request, res: Response): void {
    try {
        const { id } = req.params;
        const { status, priority } = req.body;

        // Validate that at least one field is provided
        if (!status && !priority) {
            res.status(400).json({
                error: 'At least one field (status or priority) must be provided'
            });
            return;
        }

        // Validate status if provided
        if (status && !VALID_STATUSES.includes(status)) {
            res.status(400).json({
                error: `Status must be one of: ${VALID_STATUSES.join(', ')}`
            });
            return;
        }

        // Validate priority if provided
        if (priority && !VALID_PRIORITIES.includes(priority)) {
            res.status(400).json({
                error: `Priority must be one of: ${VALID_PRIORITIES.join(', ')}`
            });
            return;
        }

        const dto: UpdateTicketDTO = {};
        if (status) dto.status = status;
        if (priority) dto.priority = priority;

        const ticket = ticketService.updateTicket(id, dto);

        if (!ticket) {
            res.status(404).json({ error: `Ticket ${id} not found` });
            return;
        }

        res.json(ticket);
    } catch (error) {
        if (error instanceof Error && error.message.includes('Invalid status transition')) {
            res.status(400).json({ error: error.message });
            return;
        }
        console.error('Error updating ticket:', error);
        res.status(500).json({ error: 'Failed to update ticket' });
    }
}

/**
 * Handles DELETE /api/tickets/:id - Permanently deletes a ticket.
 * Returns 204 No Content on success.
 * 
 * @function deleteTicket
 * @param {Request} req - Express request object with id parameter
 * @param {string} req.params.id - The ticket ID to delete (e.g., "TKT-001")
 * @param {Response} res - Express response object
 * @returns {void} Sends 204 on success, 404 if not found, 500 on error
 * 
 * @example
 * // Request: DELETE /api/tickets/TKT-001
 * 
 * // Success Response (204): No content
 * 
 * // Not Found Response (404):
 * // { "error": "Ticket TKT-001 not found" }
 */
export function deleteTicket(req: Request, res: Response): void {
    try {
        const { id } = req.params;
        const deleted = ticketService.deleteTicket(id);

        if (!deleted) {
            res.status(404).json({ error: `Ticket ${id} not found` });
            return;
        }

        res.status(204).send();
    } catch (error) {
        console.error('Error deleting ticket:', error);
        res.status(500).json({ error: 'Failed to delete ticket' });
    }
}

/**
 * Validates email address format using regex pattern.
 * Checks for basic email structure: local@domain.tld
 * 
 * @function isValidEmail
 * @param {string} email - The email address to validate
 * @returns {boolean} True if email format is valid, false otherwise
 * @private
 * 
 * @example
 * isValidEmail("test@example.com")  // true
 * isValidEmail("invalid-email")     // false
 * isValidEmail("no@domain")         // false
 */
function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}
