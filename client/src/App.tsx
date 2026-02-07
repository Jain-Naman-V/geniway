/**
 * @fileoverview Main Application Component for GeniWay Ticket Tracker.
 * Manages global state for tickets, modals, and toast notifications.
 * Orchestrates data fetching and CRUD operations.
 * @module App
 */

import { useState, useEffect, useCallback } from 'react';
import { Ticket, CreateTicketDTO, STATUS_TRANSITIONS, Status, Priority, PRIORITY_LABELS } from './types/ticket';
import * as api from './services/api';
import TicketForm from './components/TicketForm';
import TicketTable from './components/TicketTable';
import TicketDetail from './components/TicketDetail';
import StatsBar from './components/StatsBar';
import Toast, { ToastMessage } from './components/Toast';

/**
 * Main Application Component.
 * 
 * Provides the complete ticket management interface including:
 * - Header with logo and "New Ticket" button
 * - Stats bar showing ticket counts by status
 * - Ticket table with view/update actions
 * - Modal dialogs for creating tickets and viewing details
 * - Toast notifications for success/error feedback
 * 
 * @function App
 * @returns {JSX.Element} The complete application UI
 * 
 * @example
 * // Used as the root component in main.tsx:
 * <App />
 */
function App() {
    /** @type {[Ticket[], Function]} State for the list of all tickets */
    const [tickets, setTickets] = useState<Ticket[]>([]);

    /** @type {[boolean, Function]} Loading state during API calls */
    const [loading, setLoading] = useState(true);

    /** @type {[boolean, Function]} Visibility state for create ticket modal */
    const [showForm, setShowForm] = useState(false);

    /** @type {[Ticket | null, Function]} Currently selected ticket for detail view */
    const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

    /** @type {[ToastMessage[], Function]} Active toast notification messages */
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    /**
     * Displays a toast notification message.
     * Automatically removes the toast after 4 seconds.
     * 
     * @function showToast
     * @param {string} message - The message to display
     * @param {'success' | 'error'} type - Toast type for styling
     * @returns {void}
     * 
     * @example
     * showToast("Ticket created successfully!", "success");
     * showToast("Failed to create ticket", "error");
     */
    const showToast = useCallback((message: string, type: 'success' | 'error') => {
        const id = Date.now().toString();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 4000);
    }, []);

    /**
     * Removes a specific toast notification by ID.
     * Called when user clicks on a toast to dismiss it.
     * 
     * @function removeToast
     * @param {string} id - The unique ID of the toast to remove
     * @returns {void}
     */
    const removeToast = useCallback((id: string) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    /**
     * Fetches all tickets from the API.
     * Updates the tickets state and handles loading/error states.
     * Called on initial mount and when refresh button is clicked.
     * 
     * @async
     * @function fetchTickets
     * @returns {Promise<void>}
     */
    const fetchTickets = useCallback(async () => {
        try {
            setLoading(true);
            const data = await api.getAllTickets();
            setTickets(data);
        } catch (error) {
            console.error('Failed to fetch tickets:', error);
            showToast('Failed to load tickets. Please try again.', 'error');
        } finally {
            setLoading(false);
        }
    }, [showToast]);

    // Fetch tickets on component mount
    useEffect(() => {
        fetchTickets();
    }, [fetchTickets]);

    /**
     * Handles ticket creation form submission.
     * Calls the API, updates local state, closes modal, and shows toast.
     * 
     * @async
     * @function handleCreateTicket
     * @param {CreateTicketDTO} data - The new ticket data from the form
     * @returns {Promise<void>}
     * @throws {Error} Re-throws API errors for form error handling
     * 
     * @example
     * // Called by TicketForm onSubmit prop:
     * await handleCreateTicket({
     *   customerName: "John",
     *   customerEmail: "john@example.com",
     *   subject: "Issue",
     *   description: "Details",
     *   priority: "HIGH"
     * });
     */
    const handleCreateTicket = async (data: CreateTicketDTO) => {
        try {
            const newTicket = await api.createTicket(data);
            setTickets(prev => [newTicket, ...prev]);
            setShowForm(false);
            showToast(`Ticket ${newTicket.id} created successfully!`, 'success');
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to create ticket';
            showToast(message, 'error');
            throw error;
        }
    };

    /**
     * Handles ticket status update.
     * Updates the ticket via API, refreshes local state, and updates detail modal.
     * 
     * @async
     * @function handleUpdateStatus
     * @param {Ticket} ticket - The ticket to update
     * @param {Status} newStatus - The new status to set (IN_PROGRESS or RESOLVED)
     * @returns {Promise<void>}
     * 
     * @example
     * // Progress ticket to next status:
     * await handleUpdateStatus(ticket, "IN_PROGRESS");
     */
    const handleUpdateStatus = async (ticket: Ticket, newStatus: Status) => {
        try {
            const updated = await api.updateTicketStatus(ticket.id, newStatus);
            setTickets(prev => prev.map(t => t.id === updated.id ? updated : t));
            setSelectedTicket(updated);
            showToast(`Ticket ${ticket.id} updated to ${newStatus.replace('_', ' ')}`, 'success');
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to update ticket';
            showToast(message, 'error');
        }
    };

    /**
     * Handles ticket priority update.
     * Updates the ticket via API, refreshes local state, and updates detail modal.
     * 
     * @async
     * @function handleUpdatePriority
     * @param {Ticket} ticket - The ticket to update
     * @param {Priority} newPriority - The new priority to set (LOW, MEDIUM, HIGH)
     * @returns {Promise<void>}
     * 
     * @example
     * // Change priority to HIGH:
     * await handleUpdatePriority(ticket, "HIGH");
     */
    const handleUpdatePriority = async (ticket: Ticket, newPriority: Priority) => {
        try {
            const updated = await api.updateTicketPriority(ticket.id, newPriority);
            setTickets(prev => prev.map(t => t.id === updated.id ? updated : t));
            setSelectedTicket(updated);
            showToast(`Ticket ${ticket.id} priority changed to ${PRIORITY_LABELS[newPriority]}`, 'success');
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to update priority';
            showToast(message, 'error');
        }
    };

    /**
     * Gets the next valid status for a ticket based on workflow rules.
     * Returns null if no transition is possible (terminal state).
     * 
     * @function getNextStatus
     * @param {Status} currentStatus - The current status of the ticket
     * @returns {Status | null} The next valid status or null if none
     * 
     * @example
     * getNextStatus("OPEN");        // Returns "IN_PROGRESS"
     * getNextStatus("IN_PROGRESS"); // Returns "RESOLVED"
     * getNextStatus("RESOLVED");    // Returns null
     */
    const getNextStatus = (currentStatus: Status): Status | null => {
        const transitions = STATUS_TRANSITIONS[currentStatus];
        return transitions.length > 0 ? transitions[0] : null;
    };

    return (
        <div className="app-container">
            {/* Header */}
            <header className="app-header">
                <div className="app-logo">
                    <div className="app-logo-icon">🎫</div>
                    <div>
                        <h1>GeniWay</h1>
                        <span className="app-logo-subtitle">Customer Support Tracker</span>
                    </div>
                </div>
                <button className="btn btn-primary btn-lg" onClick={() => setShowForm(true)}>
                    <span>+</span> New Ticket
                </button>
            </header>

            {/* Stats */}
            <StatsBar tickets={tickets} />

            {/* Tickets Table */}
            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">
                        📋 All Tickets
                        <span style={{
                            fontSize: '0.875rem',
                            color: 'var(--color-text-muted)',
                            fontWeight: 400
                        }}>
                            ({tickets.length})
                        </span>
                    </h2>
                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={fetchTickets}
                        disabled={loading}
                    >
                        {loading ? <span className="loading-spinner" /> : '🔄'} Refresh
                    </button>
                </div>

                {loading && tickets.length === 0 ? (
                    <div className="loading-overlay">
                        <span className="loading-spinner" />
                        <span>Loading tickets...</span>
                    </div>
                ) : (
                    <TicketTable
                        tickets={tickets}
                        onViewTicket={setSelectedTicket}
                        onUpdateStatus={handleUpdateStatus}
                        getNextStatus={getNextStatus}
                    />
                )}
            </div>

            {/* Create Ticket Modal */}
            {showForm && (
                <div className="modal-overlay" onClick={() => setShowForm(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">Create New Ticket</h3>
                            <button className="modal-close" onClick={() => setShowForm(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <TicketForm
                                onSubmit={handleCreateTicket}
                                onCancel={() => setShowForm(false)}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Ticket Detail Modal */}
            {selectedTicket && (
                <div className="modal-overlay" onClick={() => setSelectedTicket(null)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">Ticket Details</h3>
                            <button className="modal-close" onClick={() => setSelectedTicket(null)}>×</button>
                        </div>
                        <div className="modal-body">
                            <TicketDetail
                                ticket={selectedTicket}
                                onUpdateStatus={handleUpdateStatus}
                                onUpdatePriority={handleUpdatePriority}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Toast Notifications */}
            <Toast messages={toasts} onRemove={removeToast} />
        </div>
    );
}

export default App;
