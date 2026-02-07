# GeniWay - Customer Support Ticket Tracker

A minimal MVP for tracking customer support tickets, built as a fullstack application.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or yarn

### Installation & Running

**1. Start the Backend Server:**
```bash
cd server
npm install
npm run dev
```
The API will be available at `http://localhost:3001`

**2. Start the Frontend (in a new terminal):**
```bash
cd client
npm install
npm run dev
```
The UI will be available at `http://localhost:5173`

---

## 🏗️ Architecture

```
GeniWay/
├── client/                    # React + Vite Frontend
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── TicketForm.tsx     # Ticket creation form with validation
│   │   │   ├── TicketTable.tsx    # Ticket list with action buttons
│   │   │   ├── TicketDetail.tsx   # Ticket detail view modal
│   │   │   ├── StatsBar.tsx       # Dashboard statistics cards
│   │   │   └── Toast.tsx          # Notification component
│   │   ├── services/
│   │   │   └── api.ts         # API client with typed functions
│   │   ├── types/
│   │   │   └── ticket.ts      # TypeScript interfaces & constants
│   │   ├── App.tsx            # Main application component
│   │   ├── main.tsx           # React entry point
│   │   └── index.css          # Complete CSS design system
│   └── ...
├── server/                    # Node.js + Express Backend
│   ├── src/
│   │   ├── controllers/
│   │   │   └── ticketController.ts  # Request handling & validation
│   │   ├── routes/
│   │   │   └── ticketRoutes.ts      # API route definitions
│   │   ├── services/
│   │   │   └── ticketService.ts     # Data layer & business logic
│   │   ├── types/
│   │   │   └── ticket.ts            # Shared type definitions
│   │   └── index.ts                 # Express server entry point
│   └── data/
│       └── tickets.json       # JSON file persistence
└── README.md
```

---

## 🔧 Technology Choices & Rationale

### Frontend: React + Vite + TypeScript
- **React**: Industry standard, component-based architecture
- **Vite**: Blazing fast HMR, simple configuration
- **TypeScript**: Type safety, better developer experience

### Backend: Express + TypeScript
- **Express**: Lightweight, flexible, widely adopted
- **TypeScript**: Consistent typing across stack
- **JSON file persistence**: Simple, no database setup required

### Styling: Vanilla CSS with Modern Design
- Clean, professional appearance without framework bloat
- CSS custom properties for theming
- Responsive design out of the box

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check endpoint |
| `GET` | `/api/tickets` | Get all tickets (sorted by date) |
| `GET` | `/api/tickets/:id` | Get single ticket by ID |
| `POST` | `/api/tickets` | Create a new ticket |
| `PATCH` | `/api/tickets/:id` | Update ticket status |
| `DELETE` | `/api/tickets/:id` | Delete a ticket |

### Request/Response Examples

**Create Ticket:**
```json
POST /api/tickets
{
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "subject": "Login Issue",
  "description": "Cannot access my account",
  "priority": "HIGH"
}
```

**Response:**
```json
{
  "id": "TKT-001",
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "subject": "Login Issue",
  "description": "Cannot access my account",
  "priority": "HIGH",
  "status": "OPEN",
  "createdAt": "2026-02-07T06:10:50.000Z",
  "updatedAt": "2026-02-07T06:10:50.000Z"
}
```

**Update Status:**
```json
PATCH /api/tickets/TKT-001
{
  "status": "IN_PROGRESS"
}
```

---

## 📚 Code Documentation

All functions throughout the codebase include comprehensive JSDoc documentation with:
- **Description**: What the function does
- **Parameters**: Input types and descriptions
- **Returns**: Output type and description
- **Examples**: Usage examples where applicable

### Backend Functions

| Module | Function | Description | Input | Output |
|--------|----------|-------------|-------|--------|
| `ticketService` | `getAllTickets()` | Fetches all tickets sorted by date | None | `Ticket[]` |
| `ticketService` | `getTicketById(id)` | Fetches single ticket | `string` | `Ticket \| undefined` |
| `ticketService` | `createTicket(dto)` | Creates new ticket | `CreateTicketDTO` | `Ticket` |
| `ticketService` | `updateTicketStatus(id, dto)` | Updates ticket status | `string, UpdateTicketDTO` | `Ticket \| null` |
| `ticketService` | `deleteTicket(id)` | Deletes a ticket | `string` | `boolean` |
| `ticketController` | `getAllTickets(req, res)` | HTTP handler for GET /tickets | `Request, Response` | `void` (sends JSON) |
| `ticketController` | `getTicketById(req, res)` | HTTP handler for GET /tickets/:id | `Request, Response` | `void` (sends JSON) |
| `ticketController` | `createTicket(req, res)` | HTTP handler for POST /tickets | `Request, Response` | `void` (sends JSON) |
| `ticketController` | `updateTicketStatus(req, res)` | HTTP handler for PATCH /tickets/:id | `Request, Response` | `void` (sends JSON) |
| `ticketController` | `deleteTicket(req, res)` | HTTP handler for DELETE /tickets/:id | `Request, Response` | `void` (sends 204) |

### Frontend Functions

| Module | Function | Description | Input | Output |
|--------|----------|-------------|-------|--------|
| `api` | `getAllTickets()` | Fetches all tickets from API | None | `Promise<Ticket[]>` |
| `api` | `getTicketById(id)` | Fetches single ticket | `string` | `Promise<Ticket>` |
| `api` | `createTicket(data)` | Creates new ticket via API | `CreateTicketDTO` | `Promise<Ticket>` |
| `api` | `updateTicketStatus(id, status)` | Updates ticket status | `string, Status` | `Promise<Ticket>` |
| `api` | `deleteTicket(id)` | Deletes ticket via API | `string` | `Promise<void>` |
| `App` | `showToast(message, type)` | Displays toast notification | `string, 'success' \| 'error'` | `void` |
| `App` | `removeToast(id)` | Removes toast by ID | `string` | `void` |
| `App` | `fetchTickets()` | Loads all tickets | None | `Promise<void>` |
| `App` | `handleCreateTicket(data)` | Handles form submission | `CreateTicketDTO` | `Promise<void>` |
| `App` | `handleUpdateStatus(ticket, status)` | Updates ticket status | `Ticket, Status` | `Promise<void>` |
| `App` | `getNextStatus(status)` | Gets next valid status | `Status` | `Status \| null` |

### React Components

| Component | Props | Description |
|-----------|-------|-------------|
| `TicketForm` | `onSubmit: (data) => Promise`, `onCancel: () => void` | Validated ticket creation form |
| `TicketTable` | `tickets: Ticket[]`, `onViewTicket`, `onUpdateStatus`, `getNextStatus` | Ticket list with actions |
| `TicketDetail` | `ticket: Ticket`, `onUpdateStatus`, `getNextStatus` | Ticket detail modal view |
| `StatsBar` | `tickets: Ticket[]` | Dashboard statistics cards |
| `Toast` | `messages: ToastMessage[]`, `onRemove: (id) => void` | Toast notification container |

### Type Definitions

| Type | Description |
|------|-------------|
| `Priority` | `'LOW' \| 'MEDIUM' \| 'HIGH'` - Ticket urgency level |
| `Status` | `'OPEN' \| 'IN_PROGRESS' \| 'RESOLVED'` - Ticket workflow state |
| `Ticket` | Complete ticket entity with all fields |
| `CreateTicketDTO` | Data for creating a new ticket |
| `UpdateTicketDTO` | Data for updating ticket status |
| `ToastMessage` | Toast notification message structure |

---

## ⚖️ Tradeoffs Made (Time Constraints)

1. **JSON file storage instead of database**: Simpler setup, but not suitable for production scale
2. **No real-time updates**: Tickets don't refresh automatically when another user makes changes
3. **Basic validation**: Both client-side and server-side validation, but could be more comprehensive (Zod)
4. **No error boundaries**: Basic error handling without comprehensive recovery

---

## 🔮 Future Improvements (With More Time)

### Technical Enhancements
- [ ] Add SQLite or PostgreSQL for proper persistence
- [ ] Implement comprehensive server-side validation with Zod
- [ ] Add request rate limiting and security middleware
- [ ] WebSocket integration for real-time updates
- [ ] Unit and integration tests with Jest/Vitest

### Feature Additions
- [ ] Search and filtering by status/priority/date
- [ ] Pagination for large ticket volumes
- [ ] Ticket assignment to support agents
- [ ] Comment/note system per ticket
- [ ] Email notifications on status changes
- [ ] Analytics dashboard

### UX Improvements
- [ ] Dark mode toggle
- [ ] Keyboard shortcuts
- [ ] Undo/redo for status changes
- [ ] Bulk status updates

---

## 🤖 AI Tools Usage

### Tools Used
- **GitHub Copilot**: Code completion and boilerplate generation
- **Claude**: Architecture decisions and code review

### How They Helped
- Accelerated boilerplate setup for Express routes
- Suggested TypeScript interfaces for data models
- Generated CSS utility classes
- Added comprehensive JSDoc documentation

### Example of Modification/Rejection
Copilot suggested using `UUID v4` for ticket IDs. I modified this to use a sequential `TKT-XXX` format instead because:
- More human-readable for support agents
- Easier to communicate over phone/chat with customers
- Sequential nature helps identify ticket volume trends

---

## 📄 License

MIT License - Built for GeniWay Interview Assessment
