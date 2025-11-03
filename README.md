# Guard WebApp

A comprehensive Guard management system for emergency drills, real incidents, and location-based alerts.

## 🏗️ Project Structure

```
Guard/
├── backend/          # NestJS backend API
├── frontend/         # React frontend (admin + user views)
├── docker-compose.yml
└── README.md
```

## 🚀 Features

### Core Functionality
- **Emergency Drills & Real Incidents**: Create and manage drills or real emergencies
- **Real-time Status Tracking**: Users mark themselves as Safe/Not Safe
- **Location-Based Alerts**: Send notifications to users in specific geographic zones
- **Smart Emergency Contacts**: Dynamic routing based on time/location
- **Live Map Dashboard**: Real-time visualization of user locations and status
- **SOS Panic Button**: One-tap emergency alert with auto-location sharing

### Admin Features (Desktop)
- Live incident dashboard with map view
- Drill and incident creator
- User status monitoring
- Zone-based alert sender
- Analytics and compliance reports
- Assembly point management

### User Features (Mobile)
- Emergency status updates
- SOS button
- Emergency contact directory
- Location sharing
- Real-time notifications
- Evacuation routes and assembly points

## 🛠️ Tech Stack

### Frontend
- React 18 + TypeScript
- Vite
- Tailwind CSS + shadcn/ui
- Mapbox GL JS / Leaflet
- Socket.io Client
- Zustand (state management)
- React Router
- PWA with offline support

### Backend
- NestJS + TypeScript
- PostgreSQL + PostGIS
- Redis (caching/sessions)
- Socket.io (WebSocket)
- TypeORM
- JWT Authentication
- Bull (job queue)

## 📦 Installation

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ with PostGIS
- Redis 6+
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Configure your database and JWT secrets
npm run migration:run
npm run start:dev
```

### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
# Configure API endpoint
npm run dev
```

### Docker Setup (Recommended)
```bash
docker-compose up -d
```

## 🔧 Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/Guard
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
PORT=3000
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:3000
VITE_WS_URL=ws://localhost:3000
VITE_MAPBOX_TOKEN=your-mapbox-token
```

## 📱 Iframe Integration

This webapp is designed to be embedded in an iframe. It communicates with the parent app via `postMessage` API:

```javascript
// Parent app sends JWT token
iframe.contentWindow.postMessage({
  type: 'AUTH_TOKEN',
  token: 'jwt-token-here',
  user: { id, name, email, role }
}, '*');

// Guard app sends events back
window.parent.postMessage({
  type: 'EMERGENCY_TRIGGERED',
  data: { incidentId, type, severity }
}, '*');
```

## 🗄️ Database Schema

Key tables:
- `users` - User profiles and roles
- `incidents` - Emergency drills and real incidents
- `user_responses` - User status during incidents
- `emergency_contacts` - Dynamic contact routing
- `notifications` - Alert history
- `assembly_points` - Safe zones with capacity tracking
- `audit_logs` - Compliance and audit trail

## 📊 API Endpoints

### Authentication
- `POST /auth/login` - Login with credentials
- `POST /auth/verify` - Verify JWT token

### Incidents
- `GET /incidents` - List all incidents
- `POST /incidents` - Create drill/incident
- `PATCH /incidents/:id/status` - Update incident status
- `GET /incidents/:id/responses` - Get user responses

### Users
- `GET /users` - List users (admin)
- `PATCH /users/:id/status` - Update user Guard status
- `POST /users/:id/location` - Update user location

### Alerts
- `POST /alerts/broadcast` - Send to all users
- `POST /alerts/zone` - Send to geographic zone
- `POST /alerts/department` - Send to department

### WebSocket Events
- `incident:created` - New incident triggered
- `user:status_updated` - User marked safe/not safe
- `alert:received` - New alert notification
- `location:updated` - User location changed

## 🚀 Deployment

Instructions for deployment will be added here.

## 📄 License

Proprietary - Internal use only
