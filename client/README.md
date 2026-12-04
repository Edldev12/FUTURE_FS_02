
# Future CRM – Frontend

The frontend of **Future CRM**, a Client Lead Management System built with React and Vite. It provides an interface for administrators to manage client leads and a public contact form for website visitors.

## Features

### Admin Authentication
- Admin login interface.
- JWT-based authentication.
- Protected CRM dashboard.

### Dashboard
- Overview of lead statistics.
- Recent leads.
- Conversion rate and analytics.
- Light and dark themes.

### Lead Management
- Create, view, edit, and delete leads.
- Update lead statuses: New, Contacted, and Converted.
- Search, filter, and sort leads.
- View detailed lead information.
- Import leads from CSV files.
- Export leads to CSV.

### Notes and Follow-ups
- Add and delete notes for individual leads.
- Schedule follow-ups.
- Mark follow-ups as completed.
- Reopen completed follow-ups.

### Public Contact Form
- Accessible at `/contact`.
- Collects visitor name, email, phone, and message.
- Sends submissions to the backend API.
- Displays success and error messages.
- Automatically generates new leads through the backend.

## Technology Stack

- React 19
- Vite 8
- JavaScript (ES Modules)
- CSS
- Vitest
- React Testing Library
- ESLint

## Project Structure

```text
client/
├── public/
├── src/
│   ├── components/
│   │   ├── __tests__/
│   │   ├── ContactForm.jsx
│   │   ├── ContactForm.css
│   │   ├── Login.jsx
│   │   └── Dashboard.jsx
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Running Future CRM backend
- MySQL database configured through the backend

### Installation

From the project root:

```bash
cd client
npm install
```

### Environment Configuration

The frontend uses the backend API at:

`http://localhost:5000/api`

To configure a different API URL, create a `.env` file inside `client/`:

```env
VITE_API_URL=http://localhost:5000/api
```

Restart the Vite development server after changing environment variables.

### Run Development Server

```bash
npm run dev
```

Open:

`http://localhost:5173`

Public contact page:

`http://localhost:5173/contact`

### Run Automated Tests

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

### Run ESLint

```bash
npm run lint
```

### Production Build

```bash
npm run build
```

The production files are generated in the `dist/` directory.

## Backend Integration

The frontend communicates with the Express backend.

Important API endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Admin login |
| GET | `/api/auth/me` | Verify admin |
| GET | `/api/leads` | Retrieve leads |
| POST | `/api/leads` | Create lead |
| PUT | `/api/leads/:id` | Update lead |
| DELETE | `/api/leads/:id` | Delete lead |
| POST | `/api/contact` | Public contact submission |

The public contact form does not require an admin token. The backend creates the lead and saves the visitor's message as a note.

## Author

**Edlawit Tsegaye**

GitHub: [Edldev12](https://github.com/Edldev12)

## Related Project

[Future CRM – Full Stack Repository](https://github.com/Edldev12/FUTURE_FS_02)
