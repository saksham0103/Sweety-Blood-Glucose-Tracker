# Sweety – Blood Glucose Tracker

Sweety is a web-based blood glucose tracking application that allows patients to record, manage, and monitor their daily glucose readings. It provides daily and monthly reports to help users understand their glucose trends.

## Features

- **User Authentication:** Register and log in securely using email and password.
- **Glucose Reading Management:** Add, view, edit, and delete glucose readings.
- **Daily Reading Slots:** Supports four reading slots:
  - Morning (fasting)
  - After breakfast
  - After lunch
  - After dinner
- **Input Validation:**
  - Glucose value must be a whole number between 40 and 600 mg/dL.
  - Only one reading is allowed per slot per day.
  - Maximum of four readings per day.
  - Future dates are not allowed.
- **Dashboard:** View glucose statistics and recent readings.
- **Reports:**
  - Daily report
  - Month-to-date report
  - Previous-month report
- **Statistics:** View highest, lowest, average, and total readings.
- **Pagination:** Supports paginated reading history.
- **Security:** Password hashing with bcrypt and JWT-based authentication.
- **Database:** PostgreSQL with user-specific reading records.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Database Driver | node-postgres (`pg`) |
| Authentication | JWT |
| Password Hashing | bcryptjs |
| Charts | Recharts |
| Icons | Lucide React |
| Testing | Node.js Test Runner |
| Development | Docker Compose |

## Project Structure

```text
sweety/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── utils/
│       ├── App.jsx
│       ├── api.js
│       ├── main.jsx
│       └── styles.css
│
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── db/
│   │   │   ├── schema.sql
│   │   │   ├── migrate.js
│   │   │   └── seed.js
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
│
├── docs/
│   └── screenshots/
│
├── docker-compose.yml
└── README.md
```

## Prerequisites

Install the following before running the application:

- Node.js 18 or newer
- npm
- PostgreSQL 14 or newer, or Docker Desktop
- Git

Verify the installations:

```bash
node --version
npm --version
git --version
```

## Installation

### 1. Clone the repository

```bash
git clone <YOUR_PUBLIC_GITHUB_REPOSITORY_URL>
cd sweety
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Install frontend dependencies

Open another terminal from the project root:

```bash
cd client
npm install
```

## Database Setup

Sweety uses PostgreSQL to store user accounts and glucose readings.

### Option A: Using Docker Compose

From the project root, run:

```bash
docker compose up -d
```

This starts the PostgreSQL database using the credentials configured in `docker-compose.yml`.

### Option B: Using an existing PostgreSQL installation

Create a database and user:

```sql
CREATE USER sweety WITH PASSWORD 'sweety_pass';
CREATE DATABASE sweety OWNER sweety;
```

Make sure the database credentials match your `DATABASE_URL`.

## Environment Configuration

Create your environment file from the example.

From the project root:

```bash
cd server
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

On macOS/Linux:

```bash
cp .env.example .env
```

Update `server/.env` with your local configuration:

```env
PORT=5000

DATABASE_URL=postgresql://sweety:sweety_pass@localhost:5432/sweety

JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d

APP_TIME_ZONE=Asia/Kolkata

CLIENT_ORIGIN=http://localhost:5173
```

**Important:** Never commit your actual `.env` file or production secrets to GitHub.

Generate a random JWT secret using Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Database Migration

After configuring the database and environment variables, run:

```bash
cd server
npm run db:migrate
```

This creates the required database tables and indexes.

## Seed Demo Data

To create a demo patient account and populate the database with sample glucose readings:

```bash
cd server
npm run db:seed
```

### Demo Account

| Field | Value |
|---|---|
| Name | Demo Patient |
| Email | demo@sweety.app |
| Password | Demo@1234 |

The seed script generates sample readings across approximately 46 calendar days, with some missing slots to simulate realistic usage.

Running the seed script again does not create duplicate readings for existing dates and slots.

**Note:** These are demonstration credentials. Do not use them for a production deployment.

## Running the Application

Sweety requires the backend and frontend to run separately.

### 1. Start the backend server

Open a terminal:

```bash
cd server
npm run dev
```

The API server runs at:

```text
http://localhost:5000
```

Health-check endpoint:

```text
http://localhost:5000/api/health
```

### 2. Start the frontend

Open another terminal:

```bash
cd client
npm run dev
```

The React application runs at:

```text
http://localhost:5173
```

Open the URL in your browser.

The Vite development server forwards API requests beginning with `/api` to the backend.

## Running Tests

Run backend tests from the server directory:

```bash
cd server
npm test
```

The tests cover the implemented utility and business logic, including:

- Input validation
- Glucose statistics
- Report date ranges
- Time-zone handling
- Month boundaries
- Leap-year handling

Run the frontend production build:

```bash
cd client
npm run build
```

The production build output is generated in the `client/dist` directory.

## API Documentation

All endpoints except registration and login require JWT authentication.

Include the following header in authenticated requests:

```http
Authorization: Bearer <JWT_TOKEN>
```

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get the currently authenticated user |

### Glucose Reading APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/readings` | Retrieve glucose readings |
| POST | `/api/readings` | Create a glucose reading |
| PUT | `/api/readings/:id` | Update a glucose reading |
| DELETE | `/api/readings/:id` | Delete a glucose reading |

The reading list endpoint supports optional query parameters:

```text
/api/readings?date=YYYY-MM-DD
/api/readings?from=YYYY-MM-DD&to=YYYY-MM-DD
/api/readings?page=1&limit=20
```

Example request body:

```json
{
  "date": "2026-12-06",
  "slot": "morning",
  "value": 105
}
```

Valid slot values:

```text
morning
after_breakfast
after_lunch
after_dinner
```

### Report APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Daily glucose report |
| GET | `/api/reports/month-to-date?date=YYYY-MM-DD` | Report from the first day of the selected month |
| GET | `/api/reports/monthly?date=YYYY-MM-DD` | Report for the previous calendar month |

### Error Response Format

Validation and application errors follow this general structure:

```json
{
  "message": "Date cannot be in the future.",
  "errors": {
    "date": "Date cannot be in the future."
  }
}
```

## Screenshots and Demo

Screenshots of the application will be maintained in:

```text
docs/screenshots/
```

Suggested screenshots:

1. Login and registration page
2. Main dashboard
3. Glucose reading form
4. Reading history
5. Daily and monthly reports

A short 2–3 minute demonstration recording can also be added here.

**Demo recording:** _Add your recording link here._

## Notes

### Assumptions

1. **Time zone:** The backend uses `APP_TIME_ZONE` to determine the current date and prevent future-dated readings. The default is `Asia/Kolkata`.

2. **Reading slots:** A patient can record up to four readings per day, one for each supported slot.

3. **Editing readings:** Users can change the date, slot, and glucose value of an existing reading, provided all validation rules are satisfied.

4. **Previous-month report:** The previous-month report represents the entire calendar month before the month containing the selected date.

5. **Statistics:** The average is rounded to one decimal place. If no readings exist, highest, lowest, and average are returned as `null`.

6. **Glucose status:** Low, in-range, and high labels are display indicators only. They are not medical diagnoses or treatment recommendations.

7. **Password security:** Passwords are hashed using bcryptjs before being stored. Passwords are limited to 8–72 characters.

8. **Data isolation:** Authenticated users can access only their own glucose readings and reports.

9. **Database constraints:** Unique constraints help prevent duplicate readings for the same user, date, and slot. Transaction-based checks protect the daily reading limit.

### What I Would Improve With More Time

- Add a dedicated doctor portal with assigned-patient management and patient glucose reports.
- Add doctor–patient assignment workflows with appropriate authorization.
- Introduce refresh tokens and secure HTTP-only cookies instead of storing access tokens in local storage.
- Add rate limiting and stronger authentication protections.
- Expand backend integration tests using Supertest and a dedicated test database.
- Add frontend component and end-to-end tests.
- Introduce proper versioned database migrations.
- Improve reporting with configurable date ranges and additional visual analytics.
- Add optional reminders for patients who miss daily readings.
- Improve accessibility and mobile responsiveness.

## License

This project was developed by Saksham Gupta 

## Doctor discovery and patient connections

Sweety supports patient and doctor accounts. Doctors can register themselves from the registration page by choosing **Doctor account** and entering their professional profile. Patient registration remains unchanged.

### Doctor onboarding and verification

1. A doctor self-registers with name, email, password, specialization, qualifications, experience and city. Clinic, bio and phone are optional.
2. The account is created with the `doctor` role and the profile starts with `verification_status = 'pending'`.
3. Pending or rejected doctors can sign in and complete their profile, but they do not appear in the public doctor directory and cannot accept patient requests.
4. A trusted platform administrator verifies the professional's identity and credentials outside the public signup flow, then marks the profile verified using the command below.

From the `server` directory, against the database configured in `server/.env`:

```powershell
npm run db:verify-doctor -- "doctor@example.com" verify
```

To reject a profile:

```powershell
npm run db:verify-doctor -- "doctor@example.com" reject
```

This is an administrator-operated CLI action, not a public API. Do not give database credentials or this command to untrusted users. Verification should only be performed after checking the doctor's identity and professional credentials.

### Patient discovery and connection flow

1. A patient signs in and selects **Find a doctor** in the patient dashboard sidebar.
2. The patient searches verified doctor profiles by name/keyword, specialization and city.
3. The directory displays public professional details. Doctor email and phone are not exposed in public search results.
4. The patient sends a connection request with an optional message.
5. The doctor sees pending requests in the doctor portal and accepts or rejects them. Only a verified doctor can accept.
6. After acceptance, an active doctor-patient relationship is created. The patient can see the doctor's phone/email and clinic details in **My doctors**. The doctor sees the patient in **My patients** and can review that patient's glucose reports.
7. Either the patient or doctor can disconnect. Disconnection immediately removes the active relationship and revokes report access. A new request is required to reconnect.

### Database migration

After configuring `DATABASE_URL` in `server/.env`, run:

```powershell
npm run db:migrate
```

The migration preserves existing patient readings and accounts, adds/maintains doctor roles, creates doctor profiles and connection requests, and adds connection status to doctor-patient assignments. Existing doctor accounts receive an incomplete pending profile and must complete it before verification. The migration is designed to be safe to rerun.

### API endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register patient |
| POST | `/api/auth/register-doctor` | Public | Self-register doctor and profile (pending verification) |
| GET | `/api/connections/doctors` | Patient | Search verified doctors |
| POST | `/api/connections/doctors/:doctorId/requests` | Patient | Send connection request |
| GET | `/api/connections/requests` | Patient | View sent requests |
| DELETE | `/api/connections/requests/:requestId` | Patient | Cancel pending request |
| GET | `/api/connections/my-doctors` | Patient | View connected doctors and their contact details |
| DELETE | `/api/connections/my-doctors/:doctorId` | Patient | Disconnect from a doctor |
| GET | `/api/doctor/profile` | Doctor | View own professional profile and verification status |
| PUT | `/api/doctor/profile` | Doctor | Update own profile (editing a verified profile returns it to pending) |
| GET | `/api/doctor/requests` | Doctor | View pending patient requests |
| POST | `/api/doctor/requests/:requestId/respond` | Doctor | Accept or reject a request |
| DELETE | `/api/doctor/patients/:patientId/connection` | Doctor | Disconnect a patient |
| GET | `/api/doctor/patients` | Doctor | List active connected patients |
| GET | `/api/doctor/patients/:patientId/reports/:type` | Doctor | Read reports for an actively connected patient |

### Privacy and authorization

- Public doctor search returns only verified profiles and excludes doctor email and phone.
- Doctor contact details are returned to a patient only when an active connection exists.
- Patient glucose reports remain private unless an active doctor-patient connection exists.
- Every doctor report request checks the active relationship on the server; hiding a frontend link is not treated as authorization.
- Either party disconnecting changes the relationship status, immediately revoking report access.
- Public registration cannot choose a privileged role; doctor role assignment occurs only through the doctor-specific registration endpoint.
- Doctor verification is an explicit administrator action and is not self-granted.


## Admin doctor verification

Doctor accounts register normally but remain pending and are not listed in the patient directory until an administrator approves them. There is no public admin registration route.

1. In `server/.env`, set `ADMIN_NAME`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` (at least 12 characters). Keep this file private and never commit it.
2. Run the database migration: `npm run db:migrate`.
3. Create or update the administrator account: `npm run db:create-admin`.
4. Sign in through the normal `/login` page using the administrator email and password. The app opens `/admin`.
5. Review pending doctors and approve or reject them. Add a reason when rejecting.

The admin dashboard only records the application's review decision. Administrators must independently check the doctor's identity and professional registration with the relevant medical council. It is not an official licence verification service.

## Switching between patient, doctor and admin accounts

The same browser profile stores one active login at a time. Open `/login` while signed in, enter the other account's email and password, and submit; the new account replaces the active session and is routed to its own dashboard. Different people can also use separate browsers or browser profiles at the same time. Patient and doctor accounts remain separate users and are not merged.
