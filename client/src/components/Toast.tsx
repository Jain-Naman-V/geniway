/**
 * @fileoverview Toast Notification Component.
 * Displays temporary success/error messages in a fixed position.
 * Messages can be dismissed by clicking on them.
 * @module components/Toast
 */

/**
 * Represents a single toast notification message.
 * @interface ToastMessage
 * @exports ToastMessage
 */
export interface ToastMessage {
    /**
     * Unique identifier for the toast (typically timestamp-based).
     * @type {string}
     */
    id: string;

    /**
     * The message text to display.
     * @type {string}
     */
    message: string;

    /**
     * Type of toast that determines styling.
     * 'success' shows green styling with checkmark.
     * 'error' shows red styling with X icon.
     * @type {'success' | 'error'}
     */
    type: 'success' | 'error';
}

/**
 * Props interface for the Toast component.
 * @interface ToastProps
 */
interface ToastProps {
    /**
     * Array of toast messages to display.
     * Each toast is rendered as a separate notification.
     * @type {ToastMessage[]}
     */
    messages: ToastMessage[];

    /**
     * Callback to remove/dismiss a toast by its ID.
     * Called when user clicks on a toast.
     * @param {string} id - The ID of the toast to remove
     * @returns {void}
     */
    onRemove: (id: string) => void;
}

/**
 * Toast Notification Component.
 * 
 * Renders a container of toast notifications in the bottom-right corner.
 * Each toast displays:
 * - Status icon (✅ for success, ❌ for error)
 * - Message text
 * - Click-to-dismiss functionality
 * 
 * Returns null if there are no messages to display.
 * 
 * @function Toast
 * @param {ToastProps} props - Component props
 * @param {ToastMessage[]} props.messages - Array of toast messages
 * @param {Function} props.onRemove - Callback to remove a toast
 * @returns {JSX.Element | null} Toast container or null if empty
 * 
 * @example
 * // Display success and error toasts:
 * const [toasts, setToasts] = useState<ToastMessage[]>([
 *   { id: "1", message: "Ticket created!", type: "success" },
 *   { id: "2", message: "Failed to save", type: "error" }
 * ]);
 * 
 * <Toast
 *   messages={toasts}
 *   onRemove={(id) => setToasts(prev => prev.filter(t => t.id !== id))}
 * />
 */
function Toast({ messages, onRemove }: ToastProps) {
    // Don't render anything if no messages
    if (messages.length === 0) return null;

    return (
        <div className="toast-container">
            {messages.map(toast => (
                <div
                    key={toast.id}
                    className={`toast toast-${toast.type}`}
                    onClick={() => onRemove(toast.id)}
                >
                    <span className="toast-icon">
                        {toast.type === 'success' ? '✅' : '❌'}
                    </span>
                    <span className="toast-message">{toast.message}</span>
                </div>
            ))}
        </div>
    );
}

export default Toast;
