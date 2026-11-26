# BMDU PeopleOps — Employee Management System

A full-stack employee directory built with React, Vite, Express, and MongoDB. The frontend supports a local preview mode and a live API mode; in API mode, employee records are stored in MongoDB through the backend REST API.

## Features

- View, search, and filter employees by status and department
- Add, edit, view, and delete employee records
- Employee summary cards and responsive desktop/mobile layouts
- Local preview mode backed by browser `localStorage`
- Live API mode backed by MongoDB
- Request validation and readable API error messages

## Tech Stack

- **Frontend:** React 19, Vite 8, Lucide React
- **Backend:** Node.js, Express 5, Mongoose 9, Zod
- **Database:** MongoDB

## Project Structure

```text
employee-management-system/
├── backend/
│   ├── src/
│   │   ├── config/          # Database and environment configuration
│   │   ├── controllers/     # Employee API handlers
│   │   ├── middleware/      # Validation and error handling
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # Express API routes
│   │   ├── utils/           # API errors, async wrapper, logger
│   │   ├── validators/      # Zod request schemas
│   │   ├── app.js
│   │   ├── seed.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Directory, forms, modals, and UI
│   │   ├── data/            # Local preview sample employees
│   │   ├── services/        # API and local preview data access
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
└── README.md
```

## Backend Architecture

The backend is organized around Express routes, controllers, request validators, Mongoose models, and shared middleware:

1. `src/server.js` loads environment configuration, connects to MongoDB, and starts the HTTP server.
2. `src/app.js` configures CORS from `CLIENT_ORIGIN`, limits JSON request bodies to 100 KB, registers `/api/health` and `/api/employees`, and installs not-found and error middleware.
3. `src/routes/employeeRoutes.js` maps employee endpoints to controller handlers and attaches validation schemas.
4. `src/middleware/validateMiddleware.js` validates request bodies, query strings, and route parameters with Zod before controllers run. Validated values replace the original body/params or are made available as `res.locals.query`.
5. `src/controllers/employeeController.js` performs employee CRUD and filtering through the Mongoose model.
6. `src/models/Employee.js` defines the persisted employee fields, timestamps, status enum, field constraints, and unique email index.

The validation schemas live in `src/validators/employeeSchema.js`. They check employee fields, accepted status and query filters, and MongoDB ObjectId format before database operations.

### Error Handling and Custom Error Classes

`src/utils/ApiError.js` defines a common `AppError` base class with an HTTP status, stable error code, message, and optional details. The project-specific error classes are:

| Class | HTTP status | Error code | Typical use |
| --- | ---: | --- | --- |
| `BadRequestError` | 400 | `BAD_REQUEST` | Malformed or invalid request |
| `ValidationError` | 400 | `VALIDATION_ERROR` | Request or model validation failure |
| `UnauthorizedError` | 401 | `UNAUTHORIZED` | Authentication required |
| `ForbiddenError` | 403 | `FORBIDDEN` | Access denied |
| `NotFoundError` | 404 | `NOT_FOUND` | Requested employee/resource not found |
| `ConflictError` | 409 | `CONFLICT` | Duplicate employee email |
| `RateLimitError` | 429 | `RATE_LIMIT_EXCEEDED` | Rate limit exceeded |

Employee controller handlers use `TryCatch` from `src/utils/asyncHandler.js` to pass rejected async operations to Express error middleware. `src/middleware/errorMiddleware.js` then normalizes known errors:

- Custom `AppError` instances retain their status, code, message, and details.
- Zod and Mongoose validation errors become `VALIDATION_ERROR` responses with field-level details.
- Malformed JSON and Mongoose cast errors become `BAD_REQUEST`.
- MongoDB duplicate-key errors become `CONFLICT`.
- Unknown errors are logged and returned as `INTERNAL_SERVER_ERROR` with HTTP 500. In development the message is exposed; outside development a generic message is returned.
- Unknown routes return a consistent `NOT_FOUND` response.

Error responses follow this format:

```json
{
  "success": false,
  "err": {
    "code": "VALIDATION_ERROR",
    "message": "validation failed",
    "details": {
      "body": {
        "email": ["Please provide a valid email address."]
      }
    }
  }
}
```

`src/utils/logger.js` provides timestamped info, warning, and error logging. Validation failures and expected application errors are logged as warnings; unexpected server errors include error details and a stack trace in server logs. Unauthorized, forbidden, and rate-limit error classes are defined for consistent error handling, but authentication and rate-limiting middleware are not currently implemented.

## Requirements

- Node.js **20.19+** (or **22.12+**)
- npm
- MongoDB running locally or a MongoDB Atlas connection string

## Getting Started

Run the backend and frontend in separate terminals.

### 1. Configure and start the backend

```bash
cd backend
npm install
cp .env.example .env
```

Set the values in `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/bmdu_employee_management
CLIENT_ORIGIN=http://localhost:5173
```

Start the API:

```bash
npm run dev
```

The API is available at `http://localhost:5000/api`. Check that it is running at `http://localhost:5000/api/health`.

To insert the sample employees into an empty database, run this from `backend/`:

```bash
npm run seed
```

The seed command skips insertion when the database already contains employee records; it does not replace existing records.

### 2. Configure and start the frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
```

Set the values in `frontend/.env` to connect to the backend:

```env
VITE_DATA_MODE=api
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the URL printed by Vite (by default, `http://localhost:5173`). Restart the Vite server after changing frontend environment variables.

## Data Modes

`VITE_DATA_MODE` selects where the frontend reads and writes employee records:

- `api` — Uses the Express API at `VITE_API_BASE_URL`; the backend and MongoDB must be running.
- `mock` — Uses sample employees and browser `localStorage`; no backend is needed. This is the value in `frontend/.env.example`.

The header displays the selected mode. The **Reset Sample Data** action is available only in mock mode.

## API Reference

All endpoints are prefixed with `/api`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | API health check |
| `GET` | `/employees` | List employees |
| `GET` | `/employees/:id` | Get one employee |
| `POST` | `/employees` | Create an employee |
| `PUT` | `/employees/:id` | Update an employee |
| `DELETE` | `/employees/:id` | Delete an employee |

`GET /employees` accepts optional query parameters:

- `search` — Case-insensitive match against name, email, phone, department, or designation
- `status` — `All`, `Active`, or `Inactive`
- `department` — Department name

List responses use the shape `{ "success": true, "count": 1, "data": [...] }`. Create and update requests expect a JSON object with the employee fields below; successful responses include the employee in `data`. A delete response includes the removed ID in `data.deletedId`.

### Employee fields

| Field | Type | Requirements |
| --- | --- | --- |
| `name` | String | Required, 2–100 characters |
| `email` | String | Required, valid email, unique |
| `phone` | String | Required, 10–15 digits (formatting characters are allowed) |
| `department` | String | Required, 2–80 characters |
| `designation` | String | Required, 2–100 characters |
| `joiningDate` | Date/string | Required, must be a valid date |
| `status` | String | `Active` or `Inactive`; defaults to `Active` |

## Development and Tests

Frontend commands (run from `frontend/`):

```bash
npm run dev
npm run lint
npm run build
npm run preview
```

Backend commands (run from `backend/`):

```bash
npm run dev
npm start
npm run seed
npm test
```

Backend tests use `TEST_MONGO_URI`, or `mongodb://127.0.0.1:27017/bmdu_employee_management_test` when it is not set. **The test suite clears employee records and drops that test database.** Point `TEST_MONGO_URI` only at a disposable test database; never use a database containing data you need to keep.
