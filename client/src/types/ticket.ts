/**
 * @fileoverview Type definitions for the Customer Support Ticket system (Frontend).
 * This module defines all TypeScript types, interfaces, and constants
 * used throughout the React frontend application.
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
 * are generated automatically by the backend.
 * @interface CreateTicketDTO
 */
export interface CreateTicketDTO {
    /** Full name of the customer (required) */
    customerName: string;
    /** Valid email address of the customer (required) */
    customerEmail: string;
    /** Brief summary of the issue (required) */
    subject: string;
    /** Detailed description of the issue (required) */
    description: string;
    /** Priority level for the new ticket */
    priority: Priority;
}

/**
 * Defines valid status transitions for ticket workflow.
 * Used by the UI to show/hide status update buttons.
 * 
 * @description
 * - OPEN tickets can transition to IN_PROGRESS
 * - IN_PROGRESS tickets can transition to RESOLVED
 * - RESOLVED tickets cannot transition (terminal state)
 * 
 * @constant {Record<Status, Status[]>}
 */
export const STATUS_TRANSITIONS: Record<Status, Status[]> = {
    OPEN: ['IN_PROGRESS'],
    IN_PROGRESS: ['RESOLVED'],
    RESOLVED: [],
};

/**
 * Human-readable labels for priority values.
 * Used for UI display in forms, badges, and tables.
 * 
 * @constant {Record<Priority, string>}
 * @example
 * PRIORITY_LABELS['HIGH'] // Returns "High"
 */
export const PRIORITY_LABELS: Record<Priority, string> = {
    LOW: 'Low',
    MEDIUM: 'Medium',
    HIGH: 'High',
};

/**
 * Human-readable labels for status values.
 * Used for UI display in badges and tables.
 * 
 * @constant {Record<Status, string>}
 * @example
 * STATUS_LABELS['IN_PROGRESS'] // Returns "In Progress"
 */
export const STATUS_LABELS: Record<Status, string> = {
    OPEN: 'Open',
    IN_PROGRESS: 'In Progress',
    RESOLVED: 'Resolved',
};
