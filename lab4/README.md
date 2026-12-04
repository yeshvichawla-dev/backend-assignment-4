# Lab 4: Secure Connect and Communication Platform

## Setup
1. Install & start MongoDB (or put an Atlas URI in .env)
2. `npm install`
3. Edit `.env` (JWT_SECRET etc.)
4. `node server.js`

## API
| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/signup | - | Register (bcrypt hashed) |
| POST | /api/auth/login | - | Returns JWT |
| POST | /api/notes | JWT | Create note |
| GET | /api/notes | JWT | List own notes |
| GET | /api/notes/:id | JWT | Get one |
| PUT | /api/notes/:id | JWT | Update |
| DELETE | /api/notes/:id | JWT (owner/admin) | Delete |
| GET | /api/notes/admin/all | JWT + admin | RBAC demo |

## Chat
Open http://localhost:5000, paste JWT, connect. Messages log as `[general] user: text`.
