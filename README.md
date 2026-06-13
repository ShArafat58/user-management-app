# User Management App

A full-stack web application for user management with registration, authentication, and an admin panel to manage users (block, unblock, delete). Built for the Itransition training programme.

## Features

- User registration and login (JWT-based authentication)
- Passwords stored securely using bcrypt hashing
- Unique email enforced at the database level (unique index)
- Admin table showing all users: name, email, last login time, and status (unverified / active / blocked)
- Multiple selection with checkboxes (including select-all in the header)
- Toolbar actions: **Block**, **Unblock**, **Delete**, **Delete unverified**
- Data sorted by last login time
- Middleware that checks on every request whether the user still exists and is not blocked — blocked or deleted users are redirected to the login page on their next action
- Any user can block or delete any other user (or themselves)

## Tech Stack

| Layer     | Technology              |
|-----------|-------------------------|
| Frontend  | React (Vite), Bootstrap |
| Backend   | Node.js, Express        |
| Database  | MySQL                   |
| Auth      | JSON Web Tokens (JWT)   |
| Hosting   | Render + Aiven (MySQL)  |

## Project Structure
task4/
├── client/          # React frontend (Vite)
├── server.js        # Express server + API routes
├── db.js            # MySQL connection pool
├── middleware.js    # Auth check (user exists & not blocked)
└── package.json

## Getting Started (Local)

### Prerequisites
- Node.js installed
- A MySQL server running (e.g. XAMPP)

### 1. Install dependencies
```bash
npm install
cd client && npm install && cd ..
```

### 2. Configure environment
Create a `.env` file in the root folder:
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=task4
JWT_SECRET=your_random_secret
PORT=3000

### 3. Run the app (two terminals)
```bash
# Terminal 1 — backend
node server.js

# Terminal 2 — frontend
cd client
npm run dev
```
Open http://localhost:5173 in your browser.

The `users` table is created automatically on server startup.

## How It Works

1. **Register / Login** — users create an account and log in; a JWT is issued and stored in the browser.
2. **Authentication middleware** — every protected request first verifies the token, then checks the database to confirm the user still exists and is not blocked. If they are blocked or deleted, the next request redirects them to the login page.
3. **User management** — authenticated users see a table of all users and can select one or many via checkboxes, then apply a toolbar action.
4. **Real deletion** — deleted users are removed from the database, not just flagged.

## License

ISC


##Live

https://user-management-app-9pc2.onrender.com/
