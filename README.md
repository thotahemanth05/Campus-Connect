# 🎓 Campus Connect

> A full-stack MERN application for university event and club management, featuring role-based dashboards, event registrations, simulated payments, QR-based tickets, attendance tracking and analytics.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel)](https://campus-connect-psi-bice.vercel.app)
[![GitHub](https://img.shields.io/badge/Source%20Code-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/thotahemanth05/Campus-Connect)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js)
![Express](https://img.shields.io/badge/Express.js-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb)
![Vercel](https://img.shields.io/badge/Deployed-Vercel-000000?logo=vercel)

---

## 🚀 Live Demo

**[Launch Campus Connect](https://campus-connect-psi-bice.vercel.app)**

Campus Connect is deployed on Vercel with MongoDB Atlas as its cloud database.

> This application is developed as an academic and portfolio demonstration. Payments are simulated, and no real financial transactions are processed.

---

## 📖 Project Overview

Campus Connect is a university event and club management platform developed using the MERN stack.

The application provides a centralized platform where students can discover and register for events, faculty can organize and manage club events, coordinators can verify tickets and track attendance, and administrators can manage users, clubs and event approvals.

The project demonstrates full-stack development, REST API integration, database management, authentication, role-based authorization and cloud deployment.

---

## 🎯 Project Objectives

- Centralize university event and club management.
- Simplify student registration for free and paid events.
- Provide digital tickets using QR codes.
- Reduce manual attendance management.
- Implement role-based access control.
- Provide event feedback and dashboard analytics.
- Demonstrate a complete full-stack application deployed to the cloud.

---

## ✨ Key Features

### 👨‍🎓 Student

- Student registration and login
- Email OTP verification
- Browse clubs and events
- Search and filter events
- Upcoming, ongoing and past event filters
- Free and paid event registration
- Simulated payment processing
- QR-based digital event tickets
- View and download tickets
- View registration history
- Cancel event registrations
- Submit event reviews and ratings
- Student dashboard

### 👨‍🏫 Faculty

- Faculty registration and login
- Create and manage club events
- Edit eligible events
- Cancel events
- View event approval status
- View assigned club events
- Monitor student registrations
- Faculty dashboard

### 👨‍💼 Coordinator

- Coordinator dashboard
- QR-based ticket verification
- Manual ticket ID verification
- Attendance marking
- Attendance status management
- Event registration monitoring
- Registration data export

### 👨‍💻 Superadmin

- User management
- Student and faculty account approvals
- Club creation and management
- Coordinator assignment
- Event approval and rejection
- Review moderation
- Dashboard analytics
- Audit logs

---

## 🌟 Project Highlights

| Feature | Implementation |
|---------|----------------|
| Authentication | JWT access and refresh tokens |
| Email Verification | Email-based OTP |
| Authorization | Role-Based Access Control |
| Event Management | Creation, approval, publishing and cancellation |
| Event Lifecycle | Upcoming, ongoing and completed events |
| Registration | Free and paid event registration |
| Payments | Simulated payment gateway |
| Digital Tickets | QR code and unique ticket ID |
| Attendance | Ticket verification and attendance marking |
| Reviews | Attendance-based review eligibility |
| Duplicate Reviews | Compound unique database index |
| Analytics | Role-specific dashboards |
| Time Zone | Indian Standard Time (IST) display |
| Database | MongoDB Atlas |
| Deployment | Vercel |

---

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|------------|---------|
| React 19 | User interface development |
| TypeScript | Type safety |
| Vite | Frontend development and build tool |
| React Router | Client-side navigation |
| Tailwind CSS | Responsive styling |
| shadcn/ui | Reusable UI components |
| Axios | REST API communication |
| Lucide React | User interface icons |
| date-fns | Date formatting |

### Backend

| Technology | Purpose |
|------------|---------|
| Node.js | JavaScript runtime |
| Express.js | REST API development |
| Mongoose | MongoDB object modeling |
| JSON Web Token | Authentication |
| bcryptjs | Password hashing |
| Nodemailer | Email and OTP delivery |
| QRCode | Digital ticket generation |
| Helmet | HTTP security headers |
| express-rate-limit | API rate limiting |
| express-validator | Request validation |

### Database and Deployment

| Technology | Purpose |
|------------|---------|
| MongoDB | NoSQL database |
| MongoDB Atlas | Cloud database hosting |
| Vercel | Application deployment |
| Git | Version control |
| GitHub | Source code management |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Users] --> B[React and TypeScript Frontend]
    B --> C[Axios REST API Requests]
    C --> D[Node.js and Express Backend]
    D --> E[Authentication and RBAC Middleware]
    E --> F[Application Modules]
    F --> G[Mongoose ODM]
    G --> H[(MongoDB Atlas)]
    F --> I[Email OTP Service]
    F --> J[QR Ticket Generation]
    F --> K[Demo Payment Gateway]
```

The frontend communicates with the backend through REST APIs.

The backend handles authentication, authorization, request validation, business logic and database operations.

MongoDB Atlas stores application data, including users, clubs, events, registrations, payments and reviews.

---

## 🔄 Application Workflow

```mermaid
flowchart TD
    A[Student Registration] --> B[Email OTP Verification]
    B --> C[Account Approval]
    C --> D[Student Login]
    D --> E[Browse Published Events]
    E --> F[Register for Event]
    F --> G{Paid Event?}
    G -->|Yes| H[Simulated Payment]
    G -->|No| I[Confirm Registration]
    H -->|Success| I
    H -->|Failure| J[Payment Failed]
    I --> K[Generate QR Ticket]
    K --> L[Coordinator Verifies Ticket]
    L --> M[Mark Attendance]
    M --> N[Event Completion]
    N --> O[Submit Review and Rating]
```

---

## 📅 Event Lifecycle

Events are categorized according to their scheduled start and end times.

| Event Status | Description |
|--------------|-------------|
| Upcoming | Event has not started |
| Ongoing | Event has started but has not ended |
| Completed | Event has finished |
| All Events | Published approved and completed events |

The application also maintains administrative event statuses:

- Pending Approval
- Approved
- Rejected
- Completed
- Cancelled

Event dates and times are displayed in Indian Standard Time (IST).

---

## 💳 Demo Payment System

Campus Connect includes a simulated payment gateway for demonstrating paid event registration.

The payment workflow demonstrates:

- Order creation
- Payment success and failure scenarios
- Registration confirmation
- Digital ticket generation
- Payment history

### Important

The payment gateway is intended for demonstration purposes only.

- No real money is collected.
- No actual bank transactions are performed.
- Users should not enter real card or banking information.
- Live Razorpay payment processing is not enabled for the public demo.

---

## 🎟️ QR Ticket and Attendance System

After successful registration, students receive a digital event ticket containing a unique ticket ID and QR code.

Coordinators can verify tickets and manage attendance.

The attendance workflow includes:

- Ticket validation
- Registration verification
- Attendance marking
- Duplicate attendance detection
- Attendance status updates

---

## ⭐ Review and Rating System

Students can submit ratings and reviews for eligible events.

Review submission requires:

- An authenticated student account
- Confirmed event registration
- Verified attendance
- Event completion
- No previously submitted review for the same event

Ratings are validated between 1 and 5.

The event's average rating and total review count are calculated using visible reviews. Administrators can moderate inappropriate reviews.

---

## 🔐 Security Features

- Password hashing using bcryptjs
- JWT-based authentication
- Access and refresh tokens
- Email OTP verification
- Role-based authorization
- Protected API endpoints
- Request validation
- API rate limiting
- Helmet security headers
- CORS configuration
- Club-level faculty access restrictions
- Registration and attendance verification
- Duplicate review prevention
- Audit logging
- Environment-based secret management

These controls demonstrate practical application security concepts. The project has not undergone a comprehensive production security audit.

---

## 👥 Role-Based Access Control

| Functionality | Student | Faculty | Coordinator | Superadmin |
|---------------|---------|---------|-------------|------------|
| Browse published events | ✅ | ✅ | ✅ | ✅ |
| Register for events | ✅ | ❌ | ❌ | ❌ |
| Create events | ❌ | ✅ | ❌ | ✅ |
| Manage assigned club events | ❌ | ✅ | ❌ | ✅ |
| Approve events | ❌ | ❌ | ❌ | ✅ |
| Verify tickets | ❌ | ❌ | ✅ | — |
| Mark attendance | ❌ | ❌ | ✅ | — |
| Submit reviews | ✅ | ❌ | ❌ | ❌ |
| Moderate reviews | ❌ | ❌ | ❌ | ✅ |
| Manage users | ❌ | ❌ | ❌ | ✅ |
| Manage clubs | ❌ | ❌ | ❌ | ✅ |
| View audit logs | ❌ | ❌ | ❌ | ✅ |

---

## 🗄️ Database Design

The application uses MongoDB with Mongoose schemas.

### Main Collections

| Collection | Purpose |
|------------|---------|
| Users | User accounts, roles and authentication |
| Clubs | Club information and assigned members |
| Events | Event details, schedules and approval status |
| Registrations | Student registrations, tickets and attendance |
| Payments | Payment-related information |
| Reviews | Event ratings and feedback |
| Audit Logs | Administrative and application activity |

### Entity Relationships

```mermaid
erDiagram
    USER ||--o{ REGISTRATION : creates
    USER ||--o{ REVIEW : submits
    USER ||--o{ EVENT : organizes
    CLUB ||--o{ EVENT : hosts
    EVENT ||--o{ REGISTRATION : receives
    EVENT ||--o{ REVIEW : receives
    REGISTRATION ||--o| REVIEW : enables
```

---

## 📂 Project Structure

```text
Campus-Connect/
│
├── app/
│   ├── backend/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── utils/
│   │   ├── server.js
│   │   └── package.json
│   │
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── student/
│   │   │   ├── faculty/
│   │   │   ├── coordinator/
│   │   │   └── admin/
│   │   ├── services/
│   │   ├── types/
│   │   └── App.tsx
│   │
│   ├── public/
│   └── package.json
│
└── README.md
```

---

## 📸 Application Screenshots

Explore the live application to view:

- Home page
- Login and registration
- Student dashboard
- Faculty dashboard
- Coordinator dashboard
- Superadmin dashboard
- Event browsing and filtering
- Event details
- Demo payment interface
- Digital QR tickets
- Attendance management
- Reviews and ratings

**[Explore Live Application](https://campus-connect-psi-bice.vercel.app)**

---

## 📌 REST API Modules

| Module | Responsibilities |
|--------|------------------|
| Authentication | Signup, login, OTP, token refresh and password reset |
| Users | Profile and account management |
| Admin | User approvals, club management and event approvals |
| Clubs | Club information and club events |
| Events | Event creation, updates, filtering and details |
| Registrations | Registration, cancellation and tickets |
| Payments | Demo payment processing and payment history |
| Coordinator | Ticket verification and attendance |
| Reviews | Review submission, deletion and moderation |

### Example API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/verify-otp` | Verify email OTP |
| GET | `/api/events` | Browse published events |
| GET | `/api/events/my-events` | Faculty club events |
| GET | `/api/events/:eventId` | Get event details |
| POST | `/api/events` | Create event |
| POST | `/api/registrations/events/:eventId/register` | Register for event |
| POST | `/api/payments/demo` | Process demo payment |
| GET | `/api/registrations/my-registrations` | Registration history |
| POST | `/api/coordinator/verify-ticket` | Verify ticket |
| POST | `/api/reviews/events/:eventId` | Submit review |
| GET | `/api/reviews/my-reviews` | Student reviews |

---

## ⚙️ Local Installation

### Prerequisites

- Node.js
- npm
- Git
- MongoDB or MongoDB Atlas account
- Email service credentials for OTP functionality

### 1. Clone the Repository

```bash
git clone https://github.com/thotahemanth05/Campus-Connect.git
cd Campus-Connect
```

### 2. Install Frontend Dependencies

```bash
cd app
npm install
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Configure Backend Environment

Create a `.env` file inside `app/backend/`.

Configure the required variables according to the backend configuration and environment example, if available.

Example placeholders:

```env
PORT=5000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_access_token_secret
JWT_REFRESH_SECRET=your_refresh_token_secret

EMAIL_USER=your_email
EMAIL_PASS=your_email_app_password

TICKET_SECRET=your_ticket_secret
```

Additional environment variables may be required for CORS, deployment and payment configuration.

Never commit actual credentials, database connection strings, API keys or JWT secrets to GitHub.

### 5. Configure Frontend Environment

Create a `.env` file inside `app/`.

```env
VITE_API_URL=http://localhost:5000/api
```

### 6. Start the Backend

Open a terminal inside `app/backend/`.

```bash
npm run dev
```

### 7. Start the Frontend

Open another terminal inside `app/`.

```bash
npm run dev
```

### 8. Open the Application

```text
Frontend: http://localhost:5173
Backend:  http://localhost:5000/api
```

Use the frontend URL displayed in the terminal if Vite selects a different port.

---

## ☁️ Cloud Deployment

| Component | Platform |
|-----------|----------|
| Frontend | Vercel |
| Backend | Vercel |
| Database | MongoDB Atlas |
| Source Code | GitHub |

### Live Application

https://campus-connect-psi-bice.vercel.app

The application uses environment variables to configure API communication, database connectivity, authentication and email services.

---

## 🧪 Testing and Validation

Development verification includes:

- Frontend production build
- TypeScript compilation checks
- Backend JavaScript syntax checks
- User authentication testing
- Email OTP verification
- Event creation and approval
- Student registration
- Ticket generation
- Manual ticket verification
- Attendance marking
- Review submission
- Upcoming and past event filtering
- Ongoing event empty-state validation
- Cloud deployment verification

Testing is primarily manual. Comprehensive automated integration, security and load testing remain outside the current project scope.

---

## 📚 Learning Outcomes

Through the development of Campus Connect, I gained practical exposure to:

- MERN stack application architecture
- Component-based frontend development
- REST API design and integration
- MongoDB database modeling
- JWT authentication and authorization
- Role-based access control
- Email OTP verification
- QR-based ticket systems
- Event lifecycle management
- Application debugging and validation
- Git and GitHub version control
- Cloud application deployment

---

## 📌 Project Scope and Limitations

Campus Connect is an academic and portfolio project designed to demonstrate full-stack development concepts.

Current limitations include:

- Payments are simulated.
- Certificate generation is not implemented.
- Automated test coverage is limited.
- Some dashboard statistics require further refinement.
- Performance optimization can be improved.
- The application is not intended for institutional production use without additional testing and security review.

---

## 📈 Possible Future Enhancements

- Certificate generation
- Push notifications
- Mobile application
- Google Calendar integration
- Advanced dashboard analytics
- Automated testing
- Performance optimization
- Live payment integration

These enhancements are optional and are not part of the current implementation.

---

## 👨‍💻 Developer

### Thota Hemanth

B.Tech – Computer Science and Engineering (Cyber Security)

Marri Laxman Reddy Institute of Technology and Management (MLRITM)

- **GitHub:** [thotahemanth05](https://github.com/thotahemanth05)
- **LinkedIn:** [Thota Hemanth](https://www.linkedin.com/in/thota-hemanth-54a3ba366/)
- **Portfolio:** [View Portfolio](https://thotahemanth05.github.io/portfolio/)
- **Live Project:** [Campus Connect](https://campus-connect-psi-bice.vercel.app)

---

## ⭐ Support

If you find this project interesting, consider giving the repository a star.

Developed by **Thota Hemanth**.
