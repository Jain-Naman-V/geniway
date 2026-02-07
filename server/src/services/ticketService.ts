/**
 * @fileoverview Ticket Service - Data layer for ticket CRUD operations.
 * Handles all data persistence using JSON file storage.
 * Provides business logic for ticket management including validation of status transitions.
 * @module services/ticketService
 */

import fs from 'fs';
import path from 'path';
import { Ticket, CreateTicketDTO, UpdateTicketDTO, STATUS_TRANSITIONS, Status } from '../types/ticket.js';

/** Path to the JSON file used for data persistence */
const DATA_FILE = path.join(process.cwd(), 'data', 'tickets.json');

/**
 * Ensures the data directory and tickets.json file exist.
 * Creates them with default empty structure if missing.
 * Called automatically by read/write operations.
 * 
 * @function ensureDataFile
 * @returns {void}
 * @private
 */
function ensureDataFile(): void {
    const dataDir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
        fs.writeFileSync(DATA_FILE, JSON.stringify({ tickets: [], lastId: 0 }, null, 2));
    }
}

/**
 * Internal data structure for the JSON file storage.
 * @interface DataStore
 * @private
 */
interface DataStore {
    /** Array of all ticket records */
    tickets: Ticket[];
    /** Last used ticket ID number (auto-increments) */
    lastId: number;
}

/**
 * Reads and parses the tickets data from the JSON file.
 * Ensures the data file exists before reading.
 * 
 * @function readData
 * @returns {DataStore} The parsed data store containing tickets and lastId
 * @private
 */
function readData(): DataStore {
    ensureDataFile();
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
}

/**
 * Writes the data store back to the JSON file.
 * Formats output with 2-space indentation for readability.
 * 
 * @function writeData
 * @param {DataStore} data - The complete data store to persist
 * @returns {void}
 * @private
 */
function writeData(data: DataStore): void {
    ensureDataFile();
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

/**
 * Generates a human-readable ticket ID in format TKT-XXX.
 * IDs are zero-padded to 3 digits (e.g., TKT-001, TKT-042).
 * 
 * @function generateTicketId
 * @param {number} lastId - The last used ID number
 * @returns {string} New ticket ID in format "TKT-XXX"
 * @example
 * generateTicketId(0)  // Returns "TKT-001"
 * generateTicketId(41) // Returns "TKT-042"
 * @private
 */
function generateTicketId(lastId: number): string {
    const newId = lastId + 1;
    return `TKT-${String(newId).padStart(3, '0')}`;
}

/**
 * Retrieves all tickets from the data store.
 * Results are sorted by creation date (newest first).
 * 
 * @function getAllTickets
 * @returns {Ticket[]} Array of all tickets sorted by createdAt descending
 * @example
 * const tickets = getAllTickets();
 * console.log(tickets[0].id); // Most recently created ticket
 */
export function getAllTickets(): Ticket[] {
    const data = readData();
    // Return tickets sorted by creation date (newest first)
    return data.tickets.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

/**
 * Retrieves a single ticket by its unique ID.
 * 
 * @function getTicketById
 * @param {string} id - The ticket ID to search for (e.g., "TKT-001")
 * @returns {Ticket | undefined} The matching ticket or undefined if not found
 * @example
 * const ticket = getTicketById("TKT-001");
 * if (ticket) {
 *   console.log(ticket.subject);
 * }
 */
export function getTicketById(id: string): Ticket | undefined {
    const data = readData();
    return data.tickets.find(ticket => ticket.id === id);
}

/**
 * Creates a new support ticket with auto-generated ID and timestamps.
 * New tickets are automatically assigned OPEN status.
 * 
 * @function createTicket
 * @param {CreateTicketDTO} dto - The ticket creation data
 * @param {string} dto.customerName - Customer's full name
 * @param {string} dto.customerEmail - Customer's email address
 * @param {string} dto.subject - Brief description of the issue
 * @param {string} dto.description - Detailed issue description
 * @param {Priority} dto.priority - Ticket urgency level (LOW/MEDIUM/HIGH)
 * @returns {Ticket} The newly created ticket with all fields populated
 * @example
 * const newTicket = createTicket({
 *   customerName: "John Doe",
 *   customerEmail: "john@example.com",
 *   subject: "Login Issue",
 *   description: "Cannot access my account",
 *   priority: "HIGH"
 * });
 * console.log(newTicket.id); // "TKT-004"
 * console.log(newTicket.status); // "OPEN"
 */
export function createTicket(dto: CreateTicketDTO): Ticket {
    const data = readData();
    const now = new Date().toISOString();

    const newTicket: Ticket = {
        id: generateTicketId(data.lastId),
        customerName: dto.customerName,
        customerEmail: dto.customerEmail,
        subject: dto.subject,
        description: dto.description,
        priority: dto.priority,
        status: 'OPEN',
        createdAt: now,
        updatedAt: now,
    };

    data.tickets.push(newTicket);
    data.lastId += 1;
    writeData(data);

    return newTicket;
}

/**
 * Updates an existing ticket's status and/or priority.
 * Status transitions are validated according to the workflow:
 * OPEN → IN_PROGRESS → RESOLVED
 * Priority can be changed freely to any valid priority level.
 * 
 * @function updateTicket
 * @param {string} id - The ticket ID to update (e.g., "TKT-001")
 * @param {UpdateTicketDTO} dto - Object containing the fields to update
 * @param {Status} [dto.status] - The target status to transition to (optional)
 * @param {Priority} [dto.priority] - The new priority level (optional)
 * @returns {Ticket | null} The updated ticket, or null if ticket not found
 * @throws {Error} If the status transition is invalid (e.g., OPEN → RESOLVED)
 * @example
 * // Update status only
 * const updated = updateTicket("TKT-001", { status: "IN_PROGRESS" });
 * 
 * @example
 * // Update priority only
 * const updated = updateTicket("TKT-001", { priority: "HIGH" });
 * 
 * @example
 * // Update both
 * const updated = updateTicket("TKT-001", { status: "IN_PROGRESS", priority: "HIGH" });
 */
export function updateTicket(id: string, dto: UpdateTicketDTO): Ticket | null {
    const data = readData();
    const ticketIndex = data.tickets.findIndex(ticket => ticket.id === id);

    if (ticketIndex === -1) {
        return null;
    }

    const ticket = data.tickets[ticketIndex];

    // If status is being updated, validate the transition
    if (dto.status !== undefined) {
        const currentStatus = ticket.status;
        const newStatus = dto.status;

        const allowedTransitions = STATUS_TRANSITIONS[currentStatus];
        if (!allowedTransitions.includes(newStatus)) {
            throw new Error(`Invalid status transition: ${currentStatus} → ${newStatus}. Allowed: ${allowedTransitions.join(', ') || 'none'}`);
        }
    }

    // Update the ticket with provided fields
    const updatedTicket: Ticket = {
        ...ticket,
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.priority !== undefined && { priority: dto.priority }),
        updatedAt: new Date().toISOString(),
    };

    data.tickets[ticketIndex] = updatedTicket;
    writeData(data);

    return updatedTicket;
}

/**
 * Permanently deletes a ticket from the data store.
 * 
 * @function deleteTicket
 * @param {string} id - The ticket ID to delete (e.g., "TKT-001")
 * @returns {boolean} True if ticket was found and deleted, false if not found
 * @example
 * const wasDeleted = deleteTicket("TKT-001");
 * if (wasDeleted) {
 *   console.log("Ticket deleted successfully");
 * } else {
 *   console.log("Ticket not found");
 * }
 */
export function deleteTicket(id: string): boolean {
    const data = readData();
    const initialLength = data.tickets.length;
    data.tickets = data.tickets.filter(ticket => ticket.id !== id);

    if (data.tickets.length < initialLength) {
        writeData(data);
        return true;
    }
    return false;
}
