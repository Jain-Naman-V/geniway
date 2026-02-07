/**
 * @fileoverview Ticket Detail Component.
 * Displays complete ticket information in a modal detail view.
 * Provides editable priority and status dropdowns.
 * @module components/TicketDetail
 */

import { Ticket, Status, Priority, STATUS_LABELS, PRIORITY_LABELS, STATUS_TRANSITIONS } from '../types/ticket';

/**
 * Props interface for the TicketDetail component.
 * @interface TicketDetailProps
 */
interface TicketDetailProps {
    /**
     * The ticket to display details for.
     * @type {Ticket}
     */
    ticket: Ticket;

    /**
     * Callback when user changes the status dropdown.
     * @param {Ticket} ticket - The ticket being updated
     * @param {Status} status - The new status to set
     * @returns {void}
     */
    onUpdateStatus: (ticket: Ticket, status: Status) => void;

    /**
     * Callback when user changes the priority dropdown.
     * @param {Ticket} ticket - The ticket being updated
     * @param {Priority} priority - The new priority to set
     * @returns {void}
     */
    onUpdatePriority: (ticket: Ticket, priority: Priority) => void;
}

/**
 * Ticket Detail Component.
 * 
 * Renders a detailed view of a single ticket including:
 * - Ticket ID (monospace, highlighted)
 * - Customer name and clickable email link
 * - Subject line
 * - Priority dropdown (editable)
 * - Status dropdown (editable, shows valid transitions only)
 * - Created timestamp
 * - Updated timestamp (if different from created)
 * - Full description text
 * 
 * @function TicketDetail
 * @param {TicketDetailProps} props - Component props
 * @returns {JSX.Element} The ticket detail view
 * 
 * @example
 * <TicketDetail
 *   ticket={selectedTicket}
 *   onUpdateStatus={(ticket, status) => handleUpdateStatus(ticket, status)}
 *   onUpdatePriority={(ticket, priority) => handleUpdatePriority(ticket, priority)}
 * />
 */
function TicketDetail({ ticket, onUpdateStatus, onUpdatePriority }: TicketDetailProps) {
    /**
     * Formats an ISO date string for detailed display.
     * Uses medium date style with short time format.
     * 
     * @function formatDate
     * @param {string} dateString - ISO 8601 date string
     * @returns {string} Formatted date string (e.g., "Feb 7, 2026, 11:30 AM")
     * @private
     */
    const formatDate = (dateString: string): string => {
        return new Intl.DateTimeFormat('en-US', {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(new Date(dateString));
    };

    /**
     * Handles priority dropdown change event.
     * Calls the onUpdatePriority callback with the new value.
     * 
     * @function handlePriorityChange
     * @param {React.ChangeEvent<HTMLSelectElement>} e - Change event
     * @private
     */
    const handlePriorityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newPriority = e.target.value as Priority;
        if (newPriority !== ticket.priority) {
            onUpdatePriority(ticket, newPriority);
        }
    };

    /**
     * Handles status dropdown change event.
     * Calls the onUpdateStatus callback with the new value.
     * 
     * @function handleStatusChange
     * @param {React.ChangeEvent<HTMLSelectElement>} e - Change event
     * @private
     */
    const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newStatus = e.target.value as Status;
        if (newStatus !== ticket.status) {
            onUpdateStatus(ticket, newStatus);
        }
    };

    /** All priority options for the dropdown */
    const priorityOptions: Priority[] = ['LOW', 'MEDIUM', 'HIGH'];

    /** 
     * Get available status options for dropdown.
     * Includes current status + valid next transitions.
     */
    const getStatusOptions = (): Status[] => {
        const validTransitions = STATUS_TRANSITIONS[ticket.status];
        return [ticket.status, ...validTransitions];
    };

    const statusOptions = getStatusOptions();
    const canChangeStatus = statusOptions.length > 1;

    return (
        <div className="ticket-detail">
            <div className="ticket-detail-row">
                <span className="ticket-detail-label">Ticket ID</span>
                <span className="ticket-detail-value" style={{
                    fontFamily: 'monospace',
                    color: 'var(--color-primary-light)'
                }}>
                    {ticket.id}
                </span>
            </div>

            <div className="ticket-detail-row">
                <span className="ticket-detail-label">Customer</span>
                <div className="ticket-detail-value">
                    <strong>{ticket.customerName}</strong>
                    <br />
                    <a href={`mailto:${ticket.customerEmail}`} style={{
                        color: 'var(--color-primary-light)',
                        textDecoration: 'none'
                    }}>
                        {ticket.customerEmail}
                    </a>
                </div>
            </div>

            <div className="ticket-detail-row">
                <span className="ticket-detail-label">Subject</span>
                <span className="ticket-detail-value" style={{ fontWeight: 500 }}>
                    {ticket.subject}
                </span>
            </div>

            <div className="ticket-detail-row">
                <span className="ticket-detail-label">Priority</span>
                <select
                    className="form-select"
                    value={ticket.priority}
                    onChange={handlePriorityChange}
                    style={{
                        width: 'auto',
                        minWidth: '120px',
                        padding: '0.5rem 2rem 0.5rem 0.75rem',
                        fontSize: '0.875rem'
                    }}
                >
                    {priorityOptions.map(priority => (
                        <option key={priority} value={priority}>
                            {PRIORITY_LABELS[priority]}
                        </option>
                    ))}
                </select>
            </div>

            <div className="ticket-detail-row">
                <span className="ticket-detail-label">Status</span>
                {canChangeStatus ? (
                    <select
                        className="form-select"
                        value={ticket.status}
                        onChange={handleStatusChange}
                        style={{
                            width: 'auto',
                            minWidth: '140px',
                            padding: '0.5rem 2rem 0.5rem 0.75rem',
                            fontSize: '0.875rem'
                        }}
                    >
                        {statusOptions.map(status => (
                            <option key={status} value={status}>
                                {STATUS_LABELS[status]}
                            </option>
                        ))}
                    </select>
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.375rem',
                            padding: '0.5rem 0.75rem',
                            background: 'var(--color-resolved-bg)',
                            color: 'var(--color-resolved)',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.875rem',
                            fontWeight: 500
                        }}>
                            ✅ {STATUS_LABELS[ticket.status]}
                        </span>
                        <span style={{
                            color: 'var(--color-text-muted)',
                            fontSize: '0.75rem'
                        }}>
                            (Final status)
                        </span>
                    </div>
                )}
            </div>

            <div className="ticket-detail-row">
                <span className="ticket-detail-label">Created</span>
                <span className="ticket-detail-value">
                    {formatDate(ticket.createdAt)}
                </span>
            </div>

            {ticket.updatedAt !== ticket.createdAt && (
                <div className="ticket-detail-row">
                    <span className="ticket-detail-label">Updated</span>
                    <span className="ticket-detail-value">
                        {formatDate(ticket.updatedAt)}
                    </span>
                </div>
            )}

            <div className="ticket-detail-row" style={{ alignItems: 'flex-start' }}>
                <span className="ticket-detail-label">Description</span>
                <div className="ticket-detail-description">
                    {ticket.description}
                </div>
            </div>
        </div>
    );
}

export default TicketDetail;
