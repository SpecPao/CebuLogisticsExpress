# CebuExpress Frontend - Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm start
```

The app will open at `http://localhost:3000`

## Features

- **Multi-role Dashboard**: Different dashboards for Admin, Driver, and Sender
- **Real-time Updates**: Socket.io integration for live notifications
- **Parcel Tracking**: Track parcels by tracking code
- **User Authentication**: Secure login and registration
- **Responsive Design**: Works on desktop and mobile devices

## Available Scripts

- `npm start` - Run development server
- `npm build` - Build for production
- `npm test` - Run tests

## Environment Setup

The app is configured to proxy API calls to `http://localhost:5000` (backend server).

Make sure the backend is running before starting the frontend.

## Structure

- **pages/**: Dashboard pages for different user roles
- **services/**: API client functions
- **components/**: Reusable components
- **styles/**: CSS stylesheets
