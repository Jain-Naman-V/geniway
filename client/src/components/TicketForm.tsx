/**
 * @fileoverview Ticket Creation Form Component.
 * Provides a validated form for creating new support tickets.
 * Includes fields for customer info, issue details, and priority.
 * @module components/TicketForm
 */

import { useState } from 'react';
import { CreateTicketDTO, Priority, PRIORITY_LABELS } from '../types/ticket';

/**
 * Props interface for the TicketForm component.
 * @interface TicketFormProps
 */
interface TicketFormProps {
    /**
     * Callback function called when the form is submitted with valid data.
     * Should return a Promise that resolves on success or rejects on error.
     * @param {CreateTicketDTO} data - The validated form data
     * @returns {Promise<void>}
     */
    onSubmit: (data: CreateTicketDTO) => Promise<void>;

    /**
     * Callback function called when the cancel button is clicked.
     * Should close/hide the form modal.
     * @returns {void}
     */
    onCancel: () => void;
}

/**
 * Ticket Creation Form Component.
 * 
 * Renders a form with validated input fields for:
 * - Customer Name (required)
 * - Customer Email (required, validated format)
 * - Subject (required)
 * - Description (required)
 * - Priority (dropdown: Low, Medium, High)
 * 
 * Handles form state, validation, submission, and error display.
 * 
 * @function TicketForm
 * @param {TicketFormProps} props - Component props
 * @param {Function} props.onSubmit - Form submission handler
 * @param {Function} props.onCancel - Cancel action handler
 * @returns {JSX.Element} The ticket creation form
 * 
 * @example
 * <TicketForm
 *   onSubmit={async (data) => {
 *     await api.createTicket(data);
 *   }}
 *   onCancel={() => setShowModal(false)}
 * />
 */
function TicketForm({ onSubmit, onCancel }: TicketFormProps) {
    /**
     * Form field values state.
     * @type {[CreateTicketDTO, Function]}
     */
    const [formData, setFormData] = useState<CreateTicketDTO>({
        customerName: '',
        customerEmail: '',
        subject: '',
        description: '',
        priority: 'MEDIUM',
    });

    /**
     * Field-level validation error messages.
     * @type {[Partial<Record<keyof CreateTicketDTO, string>>, Function]}
     */
    const [errors, setErrors] = useState<Partial<Record<keyof CreateTicketDTO, string>>>({});

    /**
     * Form submission loading state.
     * @type {[boolean, Function]}
     */
    const [submitting, setSubmitting] = useState(false);

    /**
     * Validates all form fields.
     * Sets error messages for invalid fields.
     * 
     * @function validate
     * @returns {boolean} True if all fields are valid, false otherwise
     * @private
     */
    const validate = (): boolean => {
        const newErrors: Partial<Record<keyof CreateTicketDTO, string>> = {};

        if (!formData.customerName.trim()) {
            newErrors.customerName = 'Customer name is required';
        }

        if (!formData.customerEmail.trim()) {
            newErrors.customerEmail = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail)) {
            newErrors.customerEmail = 'Invalid email format';
        }

        if (!formData.subject.trim()) {
            newErrors.subject = 'Subject is required';
        }

        if (!formData.description.trim()) {
            newErrors.description = 'Description is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    /**
     * Handles input field value changes.
     * Updates form state and clears field error if present.
     * 
     * @function handleChange
     * @param {React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>} e - Change event
     * @returns {void}
     * @private
     */
    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        // Clear error on change
        if (errors[name as keyof CreateTicketDTO]) {
            setErrors(prev => ({ ...prev, [name]: undefined }));
        }
    };

    /**
     * Handles form submission.
     * Validates form, calls onSubmit if valid, manages loading state.
     * 
     * @async
     * @function handleSubmit
     * @param {React.FormEvent} e - Form submit event
     * @returns {Promise<void>}
     * @private
     */
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) return;

        setSubmitting(true);
        try {
            await onSubmit(formData);
        } catch (error) {
            // Error is handled by parent
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} noValidate>
            <div className="form-row">
                <div className="form-group">
                    <label className="form-label form-label-required" htmlFor="customerName">
                        Customer Name
                    </label>
                    <input
                        type="text"
                        id="customerName"
                        name="customerName"
                        className="form-input"
                        placeholder="Enter customer name"
                        value={formData.customerName}
                        onChange={handleChange}
                        disabled={submitting}
                    />
                    {errors.customerName && <div className="form-error">{errors.customerName}</div>}
                </div>

                <div className="form-group">
                    <label className="form-label form-label-required" htmlFor="customerEmail">
                        Customer Email
                    </label>
                    <input
                        type="email"
                        id="customerEmail"
                        name="customerEmail"
                        className="form-input"
                        placeholder="email@example.com"
                        value={formData.customerEmail}
                        onChange={handleChange}
                        disabled={submitting}
                    />
                    {errors.customerEmail && <div className="form-error">{errors.customerEmail}</div>}
                </div>
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label className="form-label form-label-required" htmlFor="subject">
                        Subject
                    </label>
                    <input
                        type="text"
                        id="subject"
                        name="subject"
                        className="form-input"
                        placeholder="Brief description of the issue"
                        value={formData.subject}
                        onChange={handleChange}
                        disabled={submitting}
                    />
                    {errors.subject && <div className="form-error">{errors.subject}</div>}
                </div>

                <div className="form-group">
                    <label className="form-label form-label-required" htmlFor="priority">
                        Priority
                    </label>
                    <select
                        id="priority"
                        name="priority"
                        className="form-select"
                        value={formData.priority}
                        onChange={handleChange}
                        disabled={submitting}
                    >
                        {(Object.keys(PRIORITY_LABELS) as Priority[]).map(priority => (
                            <option key={priority} value={priority}>
                                {PRIORITY_LABELS[priority]}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="form-group">
                <label className="form-label form-label-required" htmlFor="description">
                    Description
                </label>
                <textarea
                    id="description"
                    name="description"
                    className="form-textarea"
                    placeholder="Provide detailed information about the issue..."
                    value={formData.description}
                    onChange={handleChange}
                    disabled={submitting}
                />
                {errors.description && <div className="form-error">{errors.description}</div>}
            </div>

            <div className="form-actions">
                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={onCancel}
                    disabled={submitting}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting}
                >
                    {submitting ? (
                        <>
                            <span className="loading-spinner" />
                            Creating...
                        </>
                    ) : (
                        'Create Ticket'
                    )}
                </button>
            </div>
        </form>
    );
}

export default TicketForm;
