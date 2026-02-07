/**
 * @fileoverview Ticket Table Component.
 * Displays tickets in a tabular format with status badges and action buttons.
 * Provides empty state when no tickets exist.
 * @module components/TicketTable
 */

import { Ticket, Status, STATUS_LABELS, PRIORITY_LABELS } from '../types/ticket';

/**
 * Props interface for the TicketTable component.
 * @interface TicketTableProps
 */
interface TicketTableProps {
    /**
     * Array of tickets to display in the table.
     * @type {Ticket[]}
     */
    tickets: Ticket[];

    /**
     * Callback when user clicks "View" on a ticket.
     * Should open the ticket detail modal.
     * @param {Ticket} ticket - The ticket to view
     * @returns {void}
     */
    onViewTicket: (ticket: Ticket) => void;

    /**
     * Callback when user clicks a status update button.
     * @param {Ticket} ticket - The ticket to update
     * @param {Status} status - The new status to set
     * @returns {void}
     */
    onUpdateStatus: (ticket: Ticket, status: Status) => void;

    /**
     * Function to get the next valid status for a ticket.
     * Returns null if no transition is available.
     * @param {Status} status - Current ticket status
     * @returns {Status | null} Next status or null
     */
    getNextStatus: (status: Status) => Status | null;
}

/**
 * Ticket Table Component.
 * 
 * Renders a table displaying all tickets with columns:
 * - Ticket ID (monospace, highlighted)
 * - Subject with customer name below
 * - Priority badge (color-coded)
 * - Status badge (color-coded)
 * - Created date (formatted)
 * - Action buttons (View, Status Update)
 * 
 * Shows an empty state with icon when no tickets exist.
 * 
 * @function TicketTable
 * @param {TicketTableProps} props - Component props
 * @returns {JSX.Element} The ticket table or empty state
 * 
 * @example
 * <TicketTable
 *   tickets={ticketList}
 *   onViewTicket={(ticket) => setSelectedTicket(ticket)}
 *   onUpdateStatus={(ticket, status) => api.updateStatus(ticket.id, status)}
 *   getNextStatus={(status) => STATUS_TRANSITIONS[status][0] || null}
 * />
 */
function TicketTable({ tickets, onViewTicket, onUpdateStatus, getNextStatus }: TicketTableProps) {
    /**
     * Formats an ISO date string for display.
     * Uses US locale with short month, day, and time.
     * 
     * @function formatDate
     * @param {string} dateString - ISO 8601 date string
     * @returns {string} Formatted date string (e.g., "Feb 7, 11:30 AM")
     * @private
     * 
     * @example
     * formatDate("2026-02-07T06:00:00.000Z") // "Feb 7, 11:30 AM" (in IST)
     */
    const formatDate = (dateString: string): string => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(date);
    };

    /**
     * Returns CSS class names for status badge styling.
     * 
     * @function getStatusBadgeClass
     * @param {Status} status - The ticket status
     * @returns {string} CSS class string for the badge
     * @private
     * 
     * @example
     * getStatusBadgeClass("OPEN")        // "badge badge-open"
     * getStatusBadgeClass("IN_PROGRESS") // "badge badge-in-progress"
     * getStatusBadgeClass("RESOLVED")    // "badge badge-resolved"
     */
    const getStatusBadgeClass = (status: Status): string => {
        switch (status) {
            case 'OPEN': return 'badge badge-open';
            case 'IN_PROGRESS': return 'badge badge-in-progress';
            case 'RESOLVED': return 'badge badge-resolved';
            default: return 'badge';
        }
    };

    /**
     * Returns CSS class names for priority badge styling.
     * 
     * @function getPriorityBadgeClass
     * @param {string} priority - The ticket priority (LOW, MEDIUM, HIGH)
     * @returns {string} CSS class string for the badge
     * @private
     * 
     * @example
     * getPriorityBadgeClass("LOW")    // "badge badge-priority-low"
     * getPriorityBadgeClass("HIGH")   // "badge badge-priority-high"
     */
    const getPriorityBadgeClass = (priority: string): string => {
        switch (priority) {
            case 'LOW': return 'badge badge-priority-low';
            case 'MEDIUM': return 'badge badge-priority-medium';
            case 'HIGH': return 'badge badge-priority-high';
            default: return 'badge';
        }
    };

    /**
     * Returns a user-friendly label for the next status action button.
     * 
     * @function getNextStatusLabel
     * @param {Status} status - Current ticket status
     * @returns {string} Button label text
     * @private
     * 
     * @example
     * getNextStatusLabel("OPEN")        // "Start Progress"
     * getNextStatusLabel("IN_PROGRESS") // "Resolve"
     * getNextStatusLabel("RESOLVED")    // ""
     */
    const getNextStatusLabel = (status: Status): string => {
        switch (status) {
            case 'OPEN': return 'Start Progress';
            case 'IN_PROGRESS': return 'Resolve';
            default: return '';
        }
    };

    // Render empty state when no tickets exist
    if (tickets.length === 0) {
        return (
            <div className="empty-state">
                <div className="empty-state-icon">📭</div>
                <h3 className="empty-state-title">No Tickets Yet</h3>
                <p className="empty-state-text">
                    Create your first ticket to get started tracking customer support requests.
                </p>
            </div>
        );
    }

    return (
        <div className="table-container">
            <table className="table">
                <thead>
                    <tr>
                        <th>Ticket ID</th>
                        <th>Subject</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {tickets.map(ticket => {
                        const nextStatus = getNextStatus(ticket.status);
                        return (
                            <tr key={ticket.id}>
                                <td className="table-cell-id">{ticket.id}</td>
                                <td className="table-cell-subject">
                                    <span className="table-cell-subject-text" title={ticket.subject}>
                                        {ticket.subject}
                                    </span>
                                    <span className="table-cell-subject-customer">
                                        {ticket.customerName}
                                    </span>
                                </td>
                                <td>
                                    <span className={getPriorityBadgeClass(ticket.priority)}>
                                        {PRIORITY_LABELS[ticket.priority]}
                                    </span>
                                </td>
                                <td>
                                    <span className={getStatusBadgeClass(ticket.status)}>
                                        {STATUS_LABELS[ticket.status]}
                                    </span>
                                </td>
                                <td className="table-cell-date">
                                    {formatDate(ticket.createdAt)}
                                </td>
                                <td>
                                    <div className="table-cell-actions">
                                        <button
                                            className="btn btn-ghost btn-sm"
                                            onClick={() => onViewTicket(ticket)}
                                            title="View Details"
                                        >
                                            👁️ View
                                        </button>
                                        {nextStatus && (
                                            <button
                                                className="btn btn-secondary btn-sm"
                                                onClick={() => onUpdateStatus(ticket, nextStatus)}
                                                title={getNextStatusLabel(ticket.status)}
                                            >
                                                {ticket.status === 'OPEN' ? '▶️' : '✅'} {getNextStatusLabel(ticket.status)}
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

export default TicketTable;
