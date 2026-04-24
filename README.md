# Lead Management CRM

A simple job fair demo CRM built with React, Node.js, Express, MongoDB, and JWT auth.

## Run Backend

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Backend runs on `http://localhost:5001`.

## Run Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## MongoDB

Make sure MongoDB is running locally. The default database is `lead-crm`:

```text
mongodb://127.0.0.1:27017/lead-crm
```

## API

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/leads`
- `POST /api/leads`
- `PUT /api/leads/:id`
- `DELETE /api/leads/:id`

Lead routes require a JWT bearer token.
