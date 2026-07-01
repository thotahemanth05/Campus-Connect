# 🎓 Campus Connect

> A full-stack MERN application for managing college clubs, events, registrations, attendance, QR-based tickets, and role-based administration.

![React](https://img.shields.io/badge/Frontend-React%2019-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?logo=node.js)
![Express](https://img.shields.io/badge/Framework-Express-000000?logo=express)
![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?logo=mongodb)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?logo=typescript)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

# 📖 Overview

Campus Connect is a modern college event management platform developed using the MERN stack.

The platform enables students to discover and register for events, faculty to organize events, coordinators to manage attendance, and administrators to control the complete system through dedicated dashboards.

The system includes secure authentication, email OTP verification, QR-based tickets, attendance tracking, dashboard analytics, and a scalable role-based architecture.

---

# ✨ Key Features

## 👨‍🎓 Student

- Student Registration & Login
- Email OTP Verification
- Browse Clubs & Events
- Search & Filter Events
- Register for Events
- QR Code Event Tickets
- View My Registrations
- Download Tickets
- Submit Reviews & Ratings
- Student Dashboard

---

## 👨‍🏫 Faculty

- Faculty Login
- Create Events
- Edit Events
- Delete Events
- Manage Club Events
- View Registrations
- Faculty Dashboard

---

## 👨‍💼 Coordinator

- Coordinator Dashboard
- QR Ticket Verification
- Attendance Management
- Event Registration Monitoring

---

## 👨‍💻 Administrator

- Manage Users
- Approve Faculty & Students
- Club Management
- Event Approval
- Dashboard Analytics
- Audit Logs

---

# 🚀 Highlights

- ✅ Role-Based Authentication
- ✅ JWT Authentication
- ✅ Email OTP Verification
- ✅ Secure Password Hashing
- ✅ QR Code Ticket Generation
- ✅ Attendance Tracking
- ✅ Dashboard Analytics
- ✅ Event Search & Filtering
- ✅ Student Reviews & Ratings
- 🚧 Razorpay Payment Integration (In Progress)
- 🚧 Certificate Generation (Planned)

---

# 🛠 Technology Stack

## Frontend

- React 19
- TypeScript
- React Router v6
- Tailwind CSS
- shadcn/ui
- Axios
- date-fns

---

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt
- Nodemailer
- QRCode
- Winston Logger

---

## Database

- MongoDB

---

## Authentication

- JWT Access Token
- Refresh Token
- Email OTP Verification
- Role-Based Access Control (RBAC)

---

## Payment

- Razorpay Integration *(Currently Under Development)*

---

# 📂 Project Structure

```
Campus-Connect
│
├── app
│   ├── backend
│   │   ├── middleware
│   │   ├── models
│   │   ├── routes
│   │   ├── scripts
│   │   ├── utils
│   │   ├── server.js
│   │   └── package.json
│   │
│   ├── src
│   │   ├── components
│   │   ├── contexts
│   │   ├── layouts
│   │   ├── pages
│   │   ├── services
│   │   ├── types
│   │   └── App.tsx
│   │
│   ├── public
│   └── package.json
│
├── README.md
├── DATABASE_SCHEMA.md
├── DEPLOYMENT_GUIDE.md
└── PROJECT_SUMMARY.md
```

---

# 📸 Screenshots

> *(Add screenshots after uploading images)*

### 🏠 Home Page

![Home](screenshots/home.png)

---

### 👨‍🎓 Student Dashboard

![Student](screenshots/student-dashboard.png)

---

### 👨‍🏫 Faculty Dashboard

![Faculty](screenshots/faculty-dashboard.png)

---

### 👨‍💻 Admin Dashboard

![Admin](screenshots/admin-dashboard.png)

---

### 📅 Event Details

![Event](screenshots/event-details.png)

---

# ⚙ Installation

## Clone Repository

```bash
git clone https://github.com/thotahemanth05/Campus-Connect.git
```

---

## Install Frontend

```bash
cd app

npm install
```

---

## Install Backend

```bash
cd backend

npm install
```

---

## Configure Backend Environment

Create a `.env` file inside the backend folder.

```env
PORT=5000

NODE_ENV=development

MONGO_URI=your_mongodb_connection

JWT_SECRET=your_secret

JWT_REFRESH_SECRET=your_refresh_secret

EMAIL_USER=your_email

EMAIL_PASS=your_email_password

RZP_KEY_ID=your_razorpay_key

RZP_KEY_SECRET=your_razorpay_secret

TICKET_SECRET=your_ticket_secret
```

---

## Configure Frontend Environment

Create `.env`

```env
VITE_API_URL=http://localhost:5000/api

VITE_RAZORPAY_KEY_ID=your_key
```

---

## Run Backend

```bash
npm run dev
```

---

## Run Frontend

```bash
npm run dev
```

---

# 🔐 Security Features

- Password Hashing using bcrypt
- JWT Authentication
- Refresh Tokens
- Email OTP Verification
- Protected Routes
- Role-Based Authorization
- Secure API Validation
- Helmet Security
- CORS Protection
- Audit Logging

---

# 📊 Available Roles

| Role | Permissions |
|------|-------------|
| Student | Register, Tickets, Reviews |
| Faculty | Manage Events |
| Coordinator | Attendance & Ticket Verification |
| Superadmin | Complete System Management |

---

# 📌 API Modules

### Authentication

- Signup
- Login
- Email OTP
- Refresh Token
- Forgot Password
- Reset Password

---

### Events

- Create Event
- Edit Event
- Delete Event
- Browse Events
- Event Details

---

### Registrations

- Register
- Cancel Registration
- Download Ticket

---

### Payments

- Razorpay Verification
- Payment History

---

### Attendance

- QR Verification
- Attendance Marking

---

### Reviews

- Event Reviews
- Ratings

---

# 📈 Future Enhancements

- 🎓 Certificate Generation
- 📱 Mobile Application
- 🔔 Push Notifications
- 🤖 AI Event Recommendations
- 📅 Google Calendar Integration
- ☁ Cloud Deployment
- 📊 Advanced Analytics

---

# 👨‍💻 Developer

**Thota Hemanth**

B.Tech – Computer Science & Engineering (Cyber Security)

Marri Laxman Reddy Institute of Technology and Management (MLRITM)

GitHub:
https://github.com/thotahemanth05

---

# 📄 License

This project is licensed under the MIT License.

---

# ⭐ Support

If you found this project useful, please consider giving it a ⭐ on GitHub.

It helps others discover the project and motivates further development.