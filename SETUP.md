# CebuExpress - Installation & Setup Guide

## Project Overview

CebuExpress is a comprehensive logistics management system designed specifically for Cebu City. It provides three main dashboards:

1. **Admin Dashboard** - System management and user control
2. **Driver Dashboard** - Parcel delivery management
3. **Sender Dashboard** - Parcel creation and tracking

## System Requirements

- Node.js v14 or higher
- MongoDB 4.4 or higher
- npm or yarn
- Windows/Mac/Linux OS

## Installation Steps

### Step 1: Install All Dependencies

From the root directory:

```bash
npm run install-all
```

This will install:
- Backend dependencies (Express, MongoDB, Socket.io, etc.)
- Frontend dependencies (React, Axios, React Router, etc.)

### Step 2: Configure Backend Environment

Navigate to `cebuexpress-backend` and create `.env` file:

```bash
cd cebuexpress-backend
cp .env.example .env
```

Edit `.env` with your settings:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/cebuexpress
JWT_SECRET=your_super_secret_jwt_key_change_this
NODE_ENV=development
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
```

### Step 3: Start MongoDB

**Windows:**
- If MongoDB is installed as a service, it should start automatically
- Or open Command Prompt and run: `mongod`

**macOS (with Homebrew):**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

### Step 4: Start Backend Server

From `cebuexpress-backend` directory:

```bash
npm run dev
```

Expected output:
```
Server running on port 5000
MongoDB connected
```

### Step 5: Start Frontend Application

From `cebuexpress-frontend` directory:

```bash
npm start
```

The application will automatically open at `http://localhost:3000`

## Running Both Simultaneously

From the root directory, run both servers together:

```bash
npm run dev
```

(Requires `concurrently` package - included in root package.json)

## Project Structure

```
CebuLogisticsExpress/
├── cebuexpress-backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Parcel.js
│   │   ├── Delivery.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── parcels.js
│   │   ├── deliveries.js
│   │   ├── notifications.js
│   │   ├── users.js
│   │   └── admin.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── cebuexpress-frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── AdminDashboard.js
│   │   │   ├── DriverDashboard.js
│   │   │   └── SenderDashboard.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   ├── Auth.css
│   │   │   └── Dashboard.css
│   │   ├── App.js
│   │   └── index.js
│   ├── public/
│   │   └── index.html
│   └── package.json
│
├── README.md
└── package.json
```

## Database Setup

The application automatically connects to MongoDB and creates collections on first run.

### Database Collections:

1. **users** - User accounts with roles (admin, driver, sender)
2. **parcels** - Parcel information and tracking
3. **deliveries** - Delivery records and status
4. **notifications** - User notifications

## User Roles & Permissions

### Admin
- ✅ View all users and drivers
- ✅ Activate/deactivate user accounts
- ✅ View system statistics
- ✅ Monitor all parcels and deliveries

### Driver
- ✅ View available parcels
- ✅ Accept parcels for delivery
- ✅ Update delivery status
- ✅ View assigned deliveries
- ✅ Receive notifications

### Sender
- ✅ Create and send parcels
- ✅ Track parcels by code
- ✅ View parcel history
- ✅ Receive status notifications

## Sample Test Accounts

Create these accounts via registration:

| Role | Email | Password | Purpose |
|------|-------|----------|---------|
| Admin | admin@cebuexpress.com | admin123 | System management |
| Driver | driver@cebuexpress.com | driver123 | Delivery management |
| Sender | sender@cebuexpress.com | sender123 | Send parcels |

## Features

### Sender Features
- **Send Parcel**: Enter receiver details, weight, content, and delivery cost
- **Track Parcel**: Real-time tracking using tracking code
- **Parcel History**: View all sent parcels
- **Notifications**: Receive updates on parcel status

### Driver Features
- **Parcel List**: View all available parcels
- **Accept Parcels**: Accept parcels for delivery
- **Status Updates**: Mark as picked-up, in-delivery, or completed
- **Notifications**: Receive parcel assignments and updates

### Admin Features
- **Dashboard Stats**: Total parcels, delivered, pending, users, drivers
- **User Management**: View and manage all users
- **Driver Management**: Monitor driver status
- **System Monitoring**: Track delivery rates and system health

## Real-time Notifications

The system uses Socket.io for real-time updates:

- Parcel status changes
- Parcel acceptance by driver
- Delivery completion notifications
- System announcements

## API Endpoints Summary

### Authentication
```
POST /api/auth/register
POST /api/auth/login
```

### Parcels
```
POST /api/parcels (Sender)
GET /api/parcels/track/:code
GET /api/parcels/sender/list (Sender)
GET /api/parcels (Admin/Driver)
PUT /api/parcels/:id/status
```

### Deliveries
```
POST /api/deliveries/accept (Driver)
GET /api/deliveries/driver/list (Driver)
PUT /api/deliveries/:id/status (Driver)
```

### Notifications
```
GET /api/notifications
PUT /api/notifications/:id/read
PUT /api/notifications/mark/all-read
```

### Admin
```
GET /api/admin/users
GET /api/admin/drivers
PUT /api/admin/users/:id/status
GET /api/admin/stats
```

## Troubleshooting

### Port Already in Use
If port 5000 is already in use:
```bash
# Windows
netstat -ano | findstr :5000

# Mac/Linux
lsof -i :5000
```

### MongoDB Connection Error
- Ensure MongoDB service is running
- Check MONGODB_URI in .env
- Default: `mongodb://localhost:27017/cebuexpress`

### Frontend Can't Connect to Backend
- Verify backend is running on port 5000
- Check proxy setting in frontend package.json
- Clear browser cache and restart

### Missing Dependencies
```bash
# For backend
cd cebuexpress-backend && npm install

# For frontend
cd cebuexpress-frontend && npm install
```

## Security Notes

- ⚠️ Change JWT_SECRET in .env before production
- ⚠️ Use strong passwords for all test accounts
- ⚠️ Enable HTTPS in production
- ⚠️ Implement rate limiting for APIs
- ⚠️ Add CORS restrictions for production

## Performance Tips

- Use database indexes for frequently queried fields
- Implement pagination for large datasets
- Cache static assets
- Optimize images and media
- Monitor API response times

## Development Mode

Backend runs with nodemon for auto-restart on file changes:
```bash
npm run dev  # In cebuexpress-backend
```

Frontend runs with hot module replacement:
```bash
npm start  # In cebuexpress-frontend
```

## Building for Production

### Backend
```bash
cd cebuexpress-backend
# Update .env with production settings
# Run: npm start (without nodemon)
```

### Frontend
```bash
cd cebuexpress-frontend
npm run build
```

## Support & Documentation

- Check README files in each directory for detailed documentation
- API structure is RESTful and follows standard conventions
- All routes are protected with JWT authentication (except /auth)

## Next Steps

1. ✅ Complete installation
2. ✅ Configure .env variables
3. ✅ Start MongoDB
4. ✅ Run backend server
5. ✅ Run frontend application
6. ✅ Register test accounts
7. ✅ Test all dashboards

---

**CebuExpress** - Efficient Logistics for Cebu City
