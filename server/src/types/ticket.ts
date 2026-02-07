/**
 * @fileoverview Type definitions for the Customer Support Ticket system.
 * This module defines all TypeScript types, interfaces, and constants
 * used throughout the backend application.
 * @module types/ticket
 */

/**
 * Priority levels for support tickets.
 * Used to categorize tickets by urgency.
 * @typedef {'LOW' | 'MEDIUM' | 'HIGH'} Priority
 */
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH';

/**
 * Status values representing the lifecycle of a support ticket.
 * Tickets progress through: OPEN → IN_PROGRESS → RESOLVED
 * @typedef {'OPEN' | 'IN_PROGRESS' | 'RESOLVED'} Status
 */
export type Status = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

/**
 * Complete ticket entity representing a customer support request.
 * Contains all ticket data including system-generated fields.
 * @interface Ticket
 */
export interface Ticket {
    /** Unique identifier in format TKT-XXX (e.g., TKT-001) */
    id: string;
    /** Full name of the customer who submitted the ticket */
    customerName: string;
    /** Email address of the customer for follow-up communication */
    customerEmail: string;
    /** Brief summary/title of the support issue */
    subject: string;
    /** Detailed description of the customer's issue or request */
    description: string;
    /** Urgency level of the ticket (LOW, MEDIUM, HIGH) */
    priority: Priority;
    /** Current workflow status of the ticket */
    status: Status;
    /** ISO 8601 timestamp when the ticket was created */
    createdAt: string;
    /** ISO 8601 timestamp when the ticket was last updated */
    updatedAt: string;
}

/**
 * Data Transfer Object for creating a new ticket.
 * Contains only user-provided fields; system fields (id, status, timestamps)
 * are generated automatically.
 * @interface CreateTicketDTO
 */
export interface CreateTicketDTO {
    /** Full name of the customer */
    customerName: string;
    /** Valid email address of the customer */
    customerEmail: string;
    /** Brief summary of the issue (required) */
    subject: string;
    /** Detailed description of the issue (required) */
    description: string;
    /** Priority level for the new ticket */
    priority: Priority;
}

/**
 * Data Transfer Object for updating a ticket.
 * Supports updating status (with workflow validation) and/or priority.
 * @interface UpdateTicketDTO
 */
export interface UpdateTicketDTO {
    /** New status to transition the ticket to (optional) */
    status?: Status;
    /** New priority level (optional) */
    priority?: Priority;
}

/**
 * Defines valid status transitions for ticket workflow.
 * Enforces the state machine: OPEN → IN_PROGRESS → RESOLVED
 * 
 * @description
 * - OPEN tickets can only transition to IN_PROGRESS
 * - IN_PROGRESS tickets can only transition to RESOLVED
 * - RESOLVED tickets cannot transition (terminal state)
 * 
 * @constant {Record<Status, Status[]>}
 * @example
 * // Valid: OPEN → IN_PROGRESS
 * // Valid: IN_PROGRESS → RESOLVED
 * // Invalid: OPEN → RESOLVED (skipping step)
 * // Invalid: RESOLVED → OPEN (backwards)
 */
export const STATUS_TRANSITIONS: Record<Status, Status[]> = {
    OPEN: ['IN_PROGRESS'],
    IN_PROGRESS: ['RESOLVED'],
    RESOLVED: [],
};
