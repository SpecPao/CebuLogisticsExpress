# CebuExpress Backend - Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Create a `.env` file with:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/cebuexpress
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

### 3. Start MongoDB
Make sure MongoDB is running on your system.

### 4. Run Server
```bash
npm run dev
```

## API Structure

All routes require JWT authentication except `/api/auth/` endpoints.

### Authentication
- Register: `POST /api/auth/register`
- Login: `POST /api/auth/login`

### Features by Role
- **Admin**: User management, statistics, driver control
- **Driver**: Accept parcels, update delivery status
- **Sender**: Create parcels, track, receive notifications

## Database

Uses MongoDB with Mongoose ODM. Collections:
- users
- parcels
- deliveries
- notifications
