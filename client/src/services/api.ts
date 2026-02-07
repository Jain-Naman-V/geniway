/**
 * @fileoverview API Service Layer for ticket CRUD operations.
 * Provides async functions to interact with the backend REST API.
 * Handles response parsing and error transformation.
 * @module services/api
 */

import { Ticket, CreateTicketDTO, Status, Priority } from '../types/ticket';

/** Base URL for all API endpoints */
const API_BASE = '/api';

/**
 * Generic response handler for fetch requests.
 * Parses JSON responses and extracts error messages on failure.
 * 
 * @template T - The expected response type
 * @param {Response} response - Fetch API Response object
 * @returns {Promise<T>} Parsed response data
 * @throws {Error} Throws with error message from API or generic "Request failed"
 * @private
 * 
 * @example
 * const response = await fetch('/api/tickets');
 * const tickets = await handleResponse<Ticket[]>(response);
 */
async function handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(error.error || error.details?.join(', ') || 'Request failed');
    }

    // Handle 204 No Content (used by DELETE)
    if (response.status === 204) {
        return undefined as T;
    }

    return response.json();
}

/**
 * Fetches all tickets from the API.
 * Returns tickets sorted by creation date (newest first).
 * 
 * @async
 * @function getAllTickets
 * @returns {Promise<Ticket[]>} Array of all ticket objects
 * @throws {Error} If the API request fails
 * 
 * @example
 * try {
 *   const tickets = await getAllTickets();
 *   console.log(`Found ${tickets.length} tickets`);
 * } catch (error) {
 *   console.error('Failed to load tickets:', error.message);
 * }
 */
export async function getAllTickets(): Promise<Ticket[]> {
    const response = await fetch(`${API_BASE}/tickets`);
    return handleResponse<Ticket[]>(response);
}

/**
 * Fetches a single ticket by its unique ID.
 * 
 * @async
 * @function getTicketById
 * @param {string} id - The ticket ID to retrieve (e.g., "TKT-001")
 * @returns {Promise<Ticket>} The ticket object
 * @throws {Error} If ticket not found or API request fails
 * 
 * @example
 * const ticket = await getTicketById("TKT-001");
 * console.log(ticket.subject); // "Login Issue"
 */
export async function getTicketById(id: string): Promise<Ticket> {
    const response = await fetch(`${API_BASE}/tickets/${id}`);
    return handleResponse<Ticket>(response);
}

/**
 * Creates a new support ticket.
 * The API automatically generates ID, status (OPEN), and timestamps.
 * 
 * @async
 * @function createTicket
 * @param {CreateTicketDTO} data - The ticket creation data
 * @param {string} data.customerName - Customer's full name
 * @param {string} data.customerEmail - Customer's email address
 * @param {string} data.subject - Brief description of the issue
 * @param {string} data.description - Detailed issue description
 * @param {Priority} data.priority - Urgency level (LOW/MEDIUM/HIGH)
 * @returns {Promise<Ticket>} The newly created ticket with all fields
 * @throws {Error} If validation fails or API request fails
 * 
 * @example
 * const newTicket = await createTicket({
 *   customerName: "John Doe",
 *   customerEmail: "john@example.com",
 *   subject: "Login Issue",
 *   description: "Cannot access my account",
 *   priority: "HIGH"
 * });
 * console.log(newTicket.id); // "TKT-004"
 */
export async function createTicket(data: CreateTicketDTO): Promise<Ticket> {
    const response = await fetch(`${API_BASE}/tickets`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
    return handleResponse<Ticket>(response);
}

/**
 * Updates a ticket's status and/or priority.
 * Status transitions are validated: OPEN → IN_PROGRESS → RESOLVED
 * Priority can be changed freely to any valid level.
 * 
 * @async
 * @function updateTicket
 * @param {string} id - The ticket ID to update (e.g., "TKT-001")
 * @param {Object} updates - The fields to update
 * @param {Status} [updates.status] - New status (optional)
 * @param {Priority} [updates.priority] - New priority (optional)
 * @returns {Promise<Ticket>} The updated ticket object
 * @throws {Error} If invalid transition, ticket not found, or API fails
 * 
 * @example
 * // Update status only
 * const updated = await updateTicket("TKT-001", { status: "IN_PROGRESS" });
 * 
 * @example
 * // Update priority only
 * const updated = await updateTicket("TKT-001", { priority: "HIGH" });
 * 
 * @example
 * // Update both
 * const updated = await updateTicket("TKT-001", { status: "IN_PROGRESS", priority: "HIGH" });
 */
export async function updateTicket(
    id: string,
    updates: { status?: Status; priority?: Priority }
): Promise<Ticket> {
    const response = await fetch(`${API_BASE}/tickets/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
    });
    return handleResponse<Ticket>(response);
}

/**
 * Updates a ticket's status (convenience wrapper for updateTicket).
 * Only valid workflow transitions are allowed:
 * OPEN → IN_PROGRESS → RESOLVED
 * 
 * @async
 * @function updateTicketStatus
 * @param {string} id - The ticket ID to update (e.g., "TKT-001")
 * @param {Status} status - The new status to set
 * @returns {Promise<Ticket>} The updated ticket object
 * @throws {Error} If invalid transition, ticket not found, or API fails
 * 
 * @example
 * const updated = await updateTicketStatus("TKT-001", "IN_PROGRESS");
 */
export async function updateTicketStatus(id: string, status: Status): Promise<Ticket> {
    return updateTicket(id, { status });
}

/**
 * Updates a ticket's priority.
 * Priority can be changed freely to LOW, MEDIUM, or HIGH.
 * 
 * @async
 * @function updateTicketPriority
 * @param {string} id - The ticket ID to update (e.g., "TKT-001")
 * @param {Priority} priority - The new priority level
 * @returns {Promise<Ticket>} The updated ticket object
 * @throws {Error} If ticket not found or API fails
 * 
 * @example
 * const updated = await updateTicketPriority("TKT-001", "HIGH");
 * console.log(updated.priority); // "HIGH"
 */
export async function updateTicketPriority(id: string, priority: Priority): Promise<Ticket> {
    return updateTicket(id, { priority });
}

/**
 * Permanently deletes a ticket.
 * 
 * @async
 * @function deleteTicket
 * @param {string} id - The ticket ID to delete (e.g., "TKT-001")
 * @returns {Promise<void>} Resolves on successful deletion
 * @throws {Error} If ticket not found or API request fails
 * 
 * @example
 * await deleteTicket("TKT-001");
 * console.log("Ticket deleted successfully");
 */
export async function deleteTicket(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/tickets/${id}`, {
        method: 'DELETE',
    });
    return handleResponse<void>(response);
}
