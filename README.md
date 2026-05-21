# Node.js + MongoDB Backend

This project is a simple backend API server using Node.js, Express, MongoDB, and JWT authentication.

## Features

- User authentication with JWT
- Basic CRUD endpoints
- MongoDB connection

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file with your MongoDB URI and JWT secret:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   ```
3. Start the server:
   ```bash
   npm start
   ```

## Endpoints

- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login and receive JWT
- `GET /api/protected` — Example protected route

## Notes

- Replace placeholder values in `.env` with your actual credentials.
- For production, secure your secrets and configure CORS as needed.
