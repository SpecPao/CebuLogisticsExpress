# CebuExpress - Cebu City Logistics Management System

A full-stack web application for managing local logistics and parcel delivery services in Cebu City.

## Features

### Admin Dashboard
- **User Management**: View, activate/deactivate users
- **Driver Management**: Manage drivers and their status
- **Dashboard Statistics**: Real-time overview of parcels, deliveries, and users
- **System Overview**: Monitor delivery rates and system health

### Driver Dashboard
- **Parcel Management**: View assigned and available parcels
- **Accept Parcels**: Accept parcel deliveries
- **Status Updates**: Update delivery status (picked-up, in-delivery, completed, failed)
- **Notifications**: Receive real-time notifications about parcel updates
- **Delivery Details**: View parcel details including receiver information

### Sender Dashboard
- **Send Parcels**: Create and send parcels with detailed information
- **Track Parcels**: Real-time tracking of sent parcels using tracking codes
- **Parcel History**: View all sent parcels and their current status
- **Notifications**: Receive notifications on parcel status updates
- **Delivery Management**: Monitor entire delivery process

## Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **JWT** - Authentication
- **Socket.io** - Real-time notifications
- **Bcrypt** - Password hashing

### Frontend
- **React** - UI framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Socket.io Client** - Real-time communication

## Project Structure

```
cebuexpress-backend/
├── models/           # MongoDB schemas
├── routes/           # API endpoints
├── middleware/       # Authentication & authorization
├── controllers/      # Business logic (optional)
├── server.js        # Main server file
└── package.json

cebuexpress-frontend/
├── src/
│   ├── components/   # Reusable components
│   ├── pages/        # Page components
│   ├── services/     # API services
│   ├── styles/       # CSS styles
│   ├── App.js        # Main app component
│   └── index.js      # Entry point
└── package.json
```

## Installation

### Backend Setup

1. Navigate to backend directory:
```bash
cd cebuexpress-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
- MongoDB connection string
- JWT secret
- SMTP settings for email notifications

5. Start MongoDB service:
```bash
# macOS (if using Homebrew)
brew services start mongodb-community

# Windows (if installed as service)
# MongoDB should start automatically
```

6. Start the server:
```bash
npm run dev
```

Server runs on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd cebuexpress-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

Application opens at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Parcels
- `POST /api/parcels` - Create parcel (Sender)
- `GET /api/parcels/track/:code` - Track parcel by code
- `GET /api/parcels/sender/list` - Get sender's parcels
- `GET /api/parcels` - Get all parcels (Admin/Driver)
- `PUT /api/parcels/:id/status` - Update parcel status

### Deliveries
- `POST /api/deliveries/accept` - Accept parcel (Driver)
- `GET /api/deliveries/driver/list` - Get driver's deliveries
- `PUT /api/deliveries/:id/status` - Update delivery status

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/mark/all-read` - Mark all as read

### Admin
- `GET /api/admin/users` - Get all users
- `GET /api/admin/drivers` - Get all drivers
- `PUT /api/admin/users/:id/status` - Update user status
- `GET /api/admin/stats` - Get dashboard statistics

## User Roles

### Admin
- Full system access
- User and driver management
- Dashboard statistics
- System monitoring

### Driver
- View assigned parcels
- Accept parcels
- Update delivery status
- Receive delivery notifications

### Sender
- Send parcels
- Track parcels
- View parcel history
- Receive status notifications

## Default Test Credentials

### Admin
- Email: admin@cebuexpress.com
- Password: admin123

### Driver
- Email: driver@cebuexpress.com
- Password: driver123

### Sender
- Email: sender@cebuexpress.com
- Password: sender123

## Database Models

### User
- name, email, password, phone, role, address, status, createdAt

### Parcel
- trackingCode, sender, receiverName, receiverPhone, receiverAddress, weight, content, status, driver, cost, pickupLocation, deliveryLocation, createdAt, deliveredAt

### Delivery
- parcel, driver, status, currentLocation, acceptedAt, completedAt, signature, notes, createdAt

### Notification
- recipient, type, title, message, parcel, read, createdAt

## Real-time Features

Socket.io events:
- `parcel-status-update` - Parcel status changed
- `parcel-accepted` - Parcel accepted by driver
- `parcel-delivered` - Parcel delivered

## Future Enhancements

- GPS tracking for drivers
- Payment integration
- SMS notifications
- Email notifications
- Advanced analytics
- Mobile app
- Multi-language support
- Performance optimization

## Contributing

This is a local Cebu-based logistics system. For contributions, please follow best practices and test thoroughly.

## License

MIT License - Open source project

## Support

For support or issues, please contact the development team.

---

**CebuExpress** - Making local logistics simple and efficient.
