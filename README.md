
# Sweety — Blood Glucose Tracker

Sweety is a full-stack web application that allows users to record up to four blood glucose readings per day and view daily, month-to-date, and previous-month reports.

## Features

- User registration and login
- Password hashing using bcrypt
- JWT authentication with HttpOnly cookies
- Add, view, edit, and delete glucose readings
- User-specific data access
- Glucose value and date validation
- Duplicate reading prevention
- Daily, month-to-date, and previous-month reports
- Responsive React frontend
- Automated unit and integration tests
- Database setup and demo seed scripts

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Axios, React Router |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcryptjs, HttpOnly cookies |
| Testing | Node.js Test Runner, Supertest |
| Version Control | Git, GitHub |

## Prerequisites

- Node.js 22
- npm
- PostgreSQL 16

## Installation

Clone the repository:

```bash
git clone https://github.com/anmoltw7/Sweety.git
cd Sweety
```

Install backend dependencies:

```bash
cd server
npm install
```

Install frontend dependencies:

```bash
cd ../client
npm install
```

## Database Setup

Make sure PostgreSQL is running.

Connect to PostgreSQL as an administrator:

```bash
psql postgres
```

Create the database and database user:

```sql
CREATE USER sweety WITH PASSWORD 'your_password';
CREATE DATABASE sweety OWNER sweety;
```

Exit using:

```sql
\q
```

## Environment Variables

Copy `server/.env.example` to `server/.env`:

```bash
cd server
cp .env.example .env
```

Configure the following variables:

```env
PORT=4000
DATABASE_URL=postgresql://sweety:your_password@localhost:5432/sweety
JWT_SECRET=your_random_secret
NODE_ENV=development
```

Generate a secure JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into `JWT_SECRET`.

## Initialize Database

From the server directory:

```bash
npm run db:setup
npm run db:seed
```

The setup script creates the required tables. The seed script creates a demo account and sample readings for all report periods.

The seed script is intended for local development only.

## Demo Credentials

- Email: demo@sweety.test
- Password: SweetyDemo123

## Running the Application

Terminal 1 — Backend:

```bash
cd server
npm run dev
```

Terminal 2 — Frontend:

```bash
cd client
npm run dev
```

Open:

http://localhost:5173

The backend runs on port 4000. Vite forwards frontend API requests to the Express server.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/signup | Register a user |
| POST | /api/auth/login | Authenticate a user |
| POST | /api/auth/logout | Clear authentication cookie |
| GET | /api/auth/me | Get authenticated user |
| POST | /api/readings | Add a glucose reading |
| GET | /api/readings | Retrieve user readings |
| PUT | /api/readings/:id | Update a reading |
| DELETE | /api/readings/:id | Delete a reading |
| GET | /api/reports?date=2026-10-15 | Retrieve all three reports |

## Validation Rules

- Glucose value is required.
- Glucose value must be an integer between 40 and 600 mg/dl.
- Only one reading is permitted per time slot per day.
- A maximum of four readings is permitted per day.
- Reading dates cannot be in the future.
- Users can only access their own readings.

The database uses a composite unique constraint on user_id, reading_date, and slot. Combined with the four permitted slots, this also prevents duplicate readings and enforces the daily limit.

## Report Calculations

Reports are calculated using PostgreSQL aggregate functions: MAX, MIN, AVG, and COUNT.

- Daily: Selected date only.
- Month-to-date: First day of the selected month through the selected date.
- Monthly: Entire calendar month preceding the selected date.

The average is rounded to one decimal place. Empty periods return zero readings and null statistics.

## Testing

Ensure the local PostgreSQL database is configured and running.

From the server directory:

```bash
npm test
```

The test suite covers:

- Glucose value boundaries
- Missing and invalid values
- Future and invalid dates
- Invalid time slots
- Duplicate readings
- Unauthorized requests
- User data isolation
- Report calculations

Integration tests create temporary accounts in the local development database and clean them up afterwards.

## Project Structure

```text
Sweety/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── lib/
│   │   └── utils/
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── index.js
│   ├── scripts/
│   ├── test/
│   ├── schema.sql
│   └── .env.example
└── README.md
```

## Notes

### Assumptions

- The application uses the Asia/Kolkata timezone for date validation.
- Glucose readings are recorded in mg/dl.
- Each reading belongs to one of four predefined time slots.
- Signup redirects the user to the login page.
- Logout clears the authentication cookie.
- The application is designed for personal glucose record-keeping, not medical recommendations.

### Improvements with More Time

- Interactive monthly glucose charts.
- Pagination for historical readings.
- Frontend component tests.
- Docker-based deployment.
- Login rate limiting and server-side session revocation.
- Password reset and email verification.

## Author

Anmol Tiwari

Developed as part of the Kenpath software development assignment.
