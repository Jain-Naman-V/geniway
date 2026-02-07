/**
 * @fileoverview Stats Bar Component.
 * Displays summary statistics for tickets grouped by status.
 * Shows total count and counts for Open, In Progress, and Resolved.
 * @module components/StatsBar
 */

import { Ticket } from '../types/ticket';

/**
 * Props interface for the StatsBar component.
 * @interface StatsBarProps
 */
interface StatsBarProps {
    /**
     * Array of all tickets to calculate statistics from.
     * @type {Ticket[]}
     */
    tickets: Ticket[];
}

/**
 * Stats Bar Component.
 * 
 * Renders a row of 4 statistic cards showing:
 * - Total Tickets: Count of all tickets
 * - Open: Count of tickets with OPEN status
 * - In Progress: Count of tickets with IN_PROGRESS status
 * - Resolved: Count of tickets with RESOLVED status
 * 
 * Each stat card has a colored icon and responsive layout.
 * 
 * @function StatsBar
 * @param {StatsBarProps} props - Component props
 * @param {Ticket[]} props.tickets - Array of tickets to compute stats from
 * @returns {JSX.Element} The stats bar with 4 stat cards
 * 
 * @example
 * // Pass all tickets to compute statistics:
 * <StatsBar tickets={allTickets} />
 * 
 * @example
 * // Example output display:
 * // [📊 Total: 10] [⏳ Open: 4] [🔄 In Progress: 3] [✅ Resolved: 3]
 */
function StatsBar({ tickets }: StatsBarProps) {
    /**
     * Total count of all tickets.
     * @type {number}
     */
    const total = tickets.length;

    /**
     * Count of tickets with OPEN status.
     * @type {number}
     */
    const open = tickets.filter(t => t.status === 'OPEN').length;

    /**
     * Count of tickets with IN_PROGRESS status.
     * @type {number}
     */
    const inProgress = tickets.filter(t => t.status === 'IN_PROGRESS').length;

    /**
     * Count of tickets with RESOLVED status.
     * @type {number}
     */
    const resolved = tickets.filter(t => t.status === 'RESOLVED').length;

    return (
        <div className="stats-bar">
            <div className="stat-card">
                <div className="stat-icon stat-icon-total">📊</div>
                <div className="stat-content">
                    <span className="stat-value">{total}</span>
                    <span className="stat-label">Total Tickets</span>
                </div>
            </div>

            <div className="stat-card">
                <div className="stat-icon stat-icon-open">⏳</div>
                <div className="stat-content">
                    <span className="stat-value">{open}</span>
                    <span className="stat-label">Open</span>
                </div>
            </div>

            <div className="stat-card">
                <div className="stat-icon stat-icon-progress">🔄</div>
                <div className="stat-content">
                    <span className="stat-value">{inProgress}</span>
                    <span className="stat-label">In Progress</span>
                </div>
            </div>

            <div className="stat-card">
                <div className="stat-icon stat-icon-resolved">✅</div>
                <div className="stat-content">
                    <span className="stat-value">{resolved}</span>
                    <span className="stat-label">Resolved</span>
                </div>
            </div>
        </div>
    );
}

export default StatsBar;
