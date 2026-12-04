
# Future CRM – Client Lead Management System

A full-stack Client Lead Management System built with React, Node.js, Express, and MySQL. It helps administrators manage client leads, track their status, record notes, and schedule follow-ups. Website visitors can submit inquiries through a public contact form, which automatically creates new leads.

## Features

### Public Contact Form
- Public contact page available at `/contact`.
- Collects name, email, phone, and message.
- Automatically creates a new lead in the database.
- Saves the visitor's message as a lead note.
- No admin login required to submit an inquiry.

### Admin Authentication
- Secure admin login.
- Password hashing with bcryptjs.
- JWT-based authentication.
- Protected lead management endpoints.

### Lead Management
- Create, view, update, and delete leads.
- Track lead status: New, Contacted, and Converted.
- Search, filter, and sort leads.
- View detailed lead information.
- Import and export leads using CSV files.

### Notes and Follow-ups
- Add and delete notes for each lead.
- Create follow-up reminders.
- Track follow-up completion and reopening.

### Dashboard and Analytics
- Lead statistics and conversion rate.
- Analytics and monthly lead growth.
- Recent leads overview.
- Light and dark themes.
- Responsive interface.

## Technology Stack

**Frontend**
- React
- Vite
- JavaScript
- CSS
- Vitest and React Testing Library

**Backend**
- Node.js
- Express.js
- MySQL
- mysql2
- JWT
- bcryptjs

## Project Structure

```text
FUTURE_FS_02/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── routes/
│   │   └── server.js
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Edldev12/FUTURE_FS_02.git
cd FUTURE_FS_02
```

### 2. Configure the MySQL database

Create a MySQL database named:

```sql
CREATE DATABASE future_crm;
```

Create the required tables using the database schema included in the project.

### 3. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside `server/`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=future_crm
JWT_SECRET=your_secure_secret
```

Use your own secure credentials. Never commit `.env` to GitHub.

Start the backend:

```bash
npm run dev
```

Backend URL:

`http://localhost:5000`

### 4. Configure the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Admin login |
| GET | `/api/auth/me` | Get authenticated admin |

### Leads

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/leads` | List leads |
| POST | `/api/leads` | Create lead |
| GET | `/api/leads/:id` | Get lead details |
| PUT | `/api/leads/:id` | Update lead |
| DELETE | `/api/leads/:id` | Delete lead |

### Public Contact

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/contact` | Submit website contact form |

A successful contact submission creates a lead with `source = website` and `status = new`. The visitor's message is stored in the lead notes.

## Testing

Run frontend automated tests:

```bash
cd client
npm test
```

Run lint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

## Author

**Edlawit Tsegaye**

GitHub: [Edldev12](https://github.com/Edldev12)

## License

This project was developed as part of the Future Interns Full Stack Development internship task.
