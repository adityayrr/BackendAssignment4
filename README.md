# Lab 4: Secure Connect and Communication Platform

Modular Node.js and Express backend featuring JWT authentication (Bearer header and HTTP cookie), role-based access control (RBAC), Mongoose persistence, Node.js `EventEmitter` audit logging, and real-time room chat using Socket.IO.

## Prerequisites

- Node.js (v18+ recommended)
- MongoDB running locally or accessible via connection string

## Setup Instructions

1. Install dependencies:

```bash
npm install
```

2. Create your environment file from `.env.example`:

```bash
cp .env.example .env
```

3. Update `.env` with your configuration:

- `PORT=5000`
- `MONGO_URI=mongodb://localhost:27017/secure_connect`
- `JWT_SECRET=your_jwt_secret_here`

4. Start the server:

```bash
node server.js
```

Expected startup logs:

```text
[db] Connected to MongoDB
[server] listening on http://localhost:5000
```

## API Testing Payloads & Curl Examples

### 1. Authentication

Register a standard user (`POST /api/auth/signup`):

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "username": "alice",
    "email": "alice@example.com",
    "password": "password123"
  }'
```

Register an admin user (`POST /api/auth/signup`):

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "username": "adminuser",
    "email": "admin@example.com",
    "password": "password123",
    "role": "admin"
  }'
```

Login (`POST /api/auth/login`) — returns JWT in JSON and sets `token` cookie:

```bash
curl -i -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "password123"
  }'
```

Get authenticated profile (`GET /api/auth/profile`) using Bearer header or Cookie:

```bash
curl http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"
```

```bash
curl http://localhost:5000/api/auth/profile \
  -H "Cookie: token=<YOUR_JWT_TOKEN>"
```

### 2. Notes CRUD (Protected)

Create a note (`POST /api/notes`):

```bash
curl -X POST http://localhost:5000/api/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>" \
  -d '{
    "title": "Lab 4 Checklist",
    "content": "Verify JWT auth, RBAC, EventEmitter, and Socket.IO chat."
  }'
```

List your notes (`GET /api/notes`):

```bash
curl http://localhost:5000/api/notes \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"
```

Get a single note by ID (`GET /api/notes/:id`):

```bash
curl http://localhost:5000/api/notes/<NOTE_ID> \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"
```

Update a note by ID (`PUT /api/notes/:id`):

```bash
curl -X PUT http://localhost:5000/api/notes/<NOTE_ID> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>" \
  -d '{
    "title": "Lab 4 Checklist Updated",
    "content": "All endpoints tested successfully."
  }'
```

Delete a note by ID (`DELETE /api/notes/:id`):

```bash
curl -X DELETE http://localhost:5000/api/notes/<NOTE_ID> \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"
```

### 3. Admin RBAC Routes

Calling admin routes with a `user` token returns `403` (`Access denied: insufficient permissions`). Calling with an `admin` token succeeds.

List all users (`GET /api/admin/users`):

```bash
curl http://localhost:5000/api/admin/users \
  -H "Authorization: Bearer <ADMIN_JWT_TOKEN>"
```

List all notes with owner details (`GET /api/admin/notes`):

```bash
curl http://localhost:5000/api/admin/notes \
  -H "Authorization: Bearer <ADMIN_JWT_TOKEN>"
```

## Real-Time Socket.IO Chat Test

1. Start the server with `node server.js`.
2. Open `http://localhost:5000` in two separate browser tabs.
3. In Tab 1, enter username `alice`, keep room `general`, and click **Join**.
4. In Tab 2, enter username `bob`, keep room `general`, and click **Join**.
5. Send messages from either tab and observe real-time delivery in both tabs and structured event logs in the server terminal:
   - `User connected: <socketId>`
   - `<socketId> joined room general`
   - `[general] alice: Hello!`
   - `[event] Chat message dispatched in room general by alice`
   - `User disconnected: <socketId>`
