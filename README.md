# Engineering College Event Management System

A comprehensive, production-ready web application for managing college events, clubs, registrations, and payments. Built with the MERN stack (MongoDB, Express, React, Node.js).

## Features

### Multi-Role Access Control
- **Superadmin**: Full system control, manage clubs, approve users/events, view analytics
- **Faculty**: Create events, manage registrations, view attendance
- **Coordinator**: Mark attendance, verify tickets, view event registrations
- **Student**: Browse events, register, download tickets, submit reviews

### Core Functionality
- **Event Management**: Create, approve, publish events with rich details
- **Registration System**: Free and paid event registration with capacity management
- **Payment Integration**: Razorpay integration for secure payments
- **QR Code Tickets**: Generate and verify tickets with QR codes
- **Attendance Tracking**: Real-time attendance marking by coordinators
- **Review & Ratings**: Students can review events after attendance
- **Email OTP Verification**: Secure signup with email verification
- **Audit Logging**: Track all system activities

## Technology Stack

### Backend
- Node.js + Express.js
- MongoDB with Mongoose
- JWT Authentication (Access + Refresh tokens)
- bcrypt for password hashing
- Razorpay for payments
- Nodemailer for emails
- QRCode generation
- Winston for logging

### Frontend
- React 19 + TypeScript
- React Router v6
- Tailwind CSS
- shadcn/ui components
- Axios for API calls
- date-fns for date formatting

## Project Structure

```
├── app/                          # React Frontend
│   ├── src/
│   │   ├── components/           # Reusable components
│   │   ├── contexts/             # React contexts (Auth)
│   │   ├── layouts/              # Page layouts
│   │   ├── pages/                # All pages
│   │   │   ├── auth/             # Login, Signup, OTP
│   │   │   ├── admin/            # Superadmin pages
│   │   │   ├── faculty/          # Faculty pages
│   │   │   ├── coordinator/      # Coordinator pages
│   │   │   ├── student/          # Student pages
│   │   │   └── ...               # Public pages
│   │   ├── services/             # API services
│   │   └── types/                # TypeScript types
│   └── package.json
│
├── backend/                      # Node.js Backend
│   ├── models/                   # Mongoose schemas
│   │   ├── User.js
│   │   ├── Club.js
│   │   ├── Event.js
│   │   ├── Registration.js
│   │   ├── Payment.js
│   │   ├── Review.js
│   │   ├── OTP.js
│   │   └── AuditLog.js
│   ├── routes/                   # API routes
│   ├── middleware/               # Auth, validation, error handling
│   ├── utils/                    # Email, JWT, Razorpay utilities
│   ├── server.js                 # Main server file
│   └── package.json
│
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js 18+ 
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone and Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration
# Required variables:
# - MONGO_URI (MongoDB connection string)
# - JWT_SECRET (random secret key)
# - JWT_REFRESH_SECRET (random secret key)
# - RZP_KEY_ID (Razorpay key - optional for testing)
# - RZP_KEY_SECRET (Razorpay secret - optional for testing)
```

**Sample .env for testing:**
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
MONGO_URI=mongodb://localhost:27017/college_events
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_EXPIRE=1h
JWT_REFRESH_EXPIRE=7d
RZP_KEY_ID=
RZP_KEY_SECRET=
OTP_EXPIRE_MINUTES=5
OTP_MAX_ATTEMPTS=5
TICKET_SECRET=your-ticket-qr-secret-key
```

### 2. Start Backend Server

```bash
# In backend directory
npm start

# Or for development with auto-restart
npm run dev
```

The backend will start on `http://localhost:5000`

**Note:** OTPs will be displayed in the terminal for testing purposes.

### 3. Setup Frontend

```bash
cd app

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

**Sample .env for frontend:**
```env
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=
```

### 4. Start Frontend Development Server

```bash
# In app directory
npm run dev
```

The frontend will start on `http://localhost:5173`

## Testing the Application

### 1. Create Superadmin Account

Since there's no default superadmin, you need to create one manually in MongoDB:

```javascript
// Connect to MongoDB and run:
db.users.insertOne({
  role: "superadmin",
  name: "Admin User",
  email: "admin@mlritm.ac.in",
  passwordHash: "$2a$12$YourHashedPasswordHere", // Use bcrypt to hash
  emailVerified: true,
  approvalStatus: "approved",
  department: "CSE",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

Or use the API to signup and manually update the role in database.

### 2. Test Flow

1. **Signup as Student/Faculty**
   - Visit `http://localhost:5173/signup/student`
   - Fill in details (use @mlritm.ac.in email)
   - OTP will be displayed in backend terminal
   - Verify OTP

2. **Superadmin Approval**
   - Login as superadmin
   - Go to "Pending Users"
   - Approve the new user

3. **Create Club (Superadmin)**
   - Go to "Clubs" section
   - Create a new club
   - Assign faculty advisor

4. **Create Event (Faculty)**
   - Login as faculty
   - Go to "Create Event"
   - Submit event for approval

5. **Approve Event (Superadmin)**
   - Go to "Pending Events"
   - Approve the event

6. **Register for Event (Student)**
   - Browse events
   - Click "Register"
   - For paid events, complete payment (if Razorpay configured)

7. **Mark Attendance (Coordinator)**
   - Login as coordinator
   - Go to "Attendance"
   - Mark students as attended

## API Documentation

### Authentication Endpoints
- `POST /api/auth/signup-student` - Student registration
- `POST /api/auth/signup-faculty` - Faculty registration
- `POST /api/auth/verify-otp` - Verify email OTP
- `POST /api/auth/resend-otp` - Resend OTP
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with OTP

### Admin Endpoints
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/pending-users` - List pending users
- `PATCH /api/admin/approve-user/:userId` - Approve/reject user
- `GET /api/admin/users` - List all users
- `POST /api/admin/clubs` - Create club
- `GET /api/admin/clubs` - List clubs
- `GET /api/admin/pending-events` - List pending events
- `PATCH /api/admin/approve-event/:eventId` - Approve/reject event
- `GET /api/admin/audit-logs` - View audit logs

### Events Endpoints
- `GET /api/events` - List events
- `GET /api/events/:eventId` - Get event details
- `POST /api/events` - Create event (faculty)
- `PUT /api/events/:eventId` - Update event
- `DELETE /api/events/:eventId` - Cancel event
- `GET /api/events/:eventId/registrations` - Get registrations

### Registration Endpoints
- `POST /api/registrations/events/:eventId/register` - Register for event
- `GET /api/registrations/my-registrations` - My registrations
- `GET /api/registrations/:registrationId/ticket` - Get ticket
- `DELETE /api/registrations/:registrationId` - Cancel registration

### Payment Endpoints
- `POST /api/payments/verify` - Verify payment
- `POST /api/payments/webhook/razorpay` - Razorpay webhook
- `GET /api/payments/my-payments` - My payment history

### Coordinator Endpoints
- `GET /api/coordinator/events` - Get assigned events
- `GET /api/coordinator/events/:eventId/registrations` - Get registrations
- `POST /api/coordinator/registrations/:registrationId/attendance` - Mark attendance
- `POST /api/coordinator/verify-ticket` - Verify ticket

## Environment Variables Reference

### Backend (.env)
| Variable | Description | Required |
|----------|-------------|----------|
| PORT | Server port | No (default: 5000) |
| MONGO_URI | MongoDB connection string | Yes |
| JWT_SECRET | JWT signing secret | Yes |
| JWT_REFRESH_SECRET | Refresh token secret | Yes |
| RZP_KEY_ID | Razorpay Key ID | For payments |
| RZP_KEY_SECRET | Razorpay Key Secret | For payments |
| SMTP_HOST | Email SMTP host | For emails |
| SMTP_USER | Email username | For emails |
| SMTP_PASS | Email password | For emails |

### Frontend (.env)
| Variable | Description | Required |
|----------|-------------|----------|
| VITE_API_URL | Backend API URL | Yes |
| VITE_RAZORPAY_KEY_ID | Razorpay public key | For payments |

## Security Features

- Password hashing with bcrypt (12 rounds)
- JWT tokens with expiration
- Email OTP verification
- Role-based access control (RBAC)
- Rate limiting on auth endpoints
- Input validation with express-validator
- Helmet for security headers
- CORS configuration
- Audit logging for all actions

## Production Deployment

### Backend
1. Set up MongoDB Atlas
2. Configure environment variables
3. Use PM2 for process management
4. Set up Nginx reverse proxy
5. Enable HTTPS with Let's Encrypt

### Frontend
1. Build for production: `npm run build`
2. Deploy `dist/` folder to static hosting
3. Configure API URL in environment

## License

MIT License - Feel free to use for your college or organization.

## Support

For issues or questions, please check the code comments or create an issue in the repository.
