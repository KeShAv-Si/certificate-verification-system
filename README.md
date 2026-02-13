# Certificate Verification System

A production-ready, full-stack web application for managing and verifying internship certificates. Built with React.js, Node.js, Express.js, and MongoDB.

## 🌟 Features

### Authentication
- JWT-based admin authentication
- Secure password hashing with bcrypt
- Protected routes and session handling

### Admin Dashboard
- Overview statistics (total certificates, today's count, monthly count)
- Recent certificates list
- Domain-wise distribution charts
- Upload history

### Certificate Management
- **Bulk Upload**: Upload multiple certificates via Excel file (.xlsx)
- **Manual Creation**: Create individual certificates with auto-generated IDs
- **Search & Filter**: Search certificates by ID, name, email, or domain
- **Export**: Download certificates as CSV

### Certificate Verification
- Public verification page
- Real-time certificate validation
- PDF certificate generation with QR code
- Download certificates as PDF

### Security
- Rate limiting on API endpoints
- Input validation with express-validator
- CORS configuration
- Helmet security headers
- Encrypted passwords

## 🛠️ Tech Stack

### Frontend
- React.js 18
- Tailwind CSS
- React Router v6
- Axios
- React Hot Toast
- Heroicons

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- Multer (file uploads)
- XLSX (Excel parsing)
- PDFKit (PDF generation)
- QRCode

## 📁 Project Structure

```
Certificate Verification System/
├── backend/
│   ├── config/          # App configuration and database
│   │   ├── config.js    # Environment configuration
│   │   ├── database.js  # MongoDB connection
│   │   └── index.js
│   ├── controllers/     # Request handlers
│   │   ├── auth.controller.js
│   │   └── certificate.controller.js
│   ├── middleware/      # Express middleware
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   ├── rateLimit.middleware.js
│   │   ├── upload.middleware.js
│   │   └── validation.middleware.js
│   ├── models/          # Mongoose schemas
│   │   ├── Certificate.js
│   │   └── User.js
│   ├── routes/          # API route definitions
│   │   ├── auth.routes.js
│   │   └── certificate.routes.js
│   ├── services/        # Business logic layer
│   │   ├── auth.service.js
│   │   └── certificate.service.js
│   ├── scripts/
│   │   └── seedAdmin.js
│   ├── utils/
│   │   ├── excelParser.js
│   │   ├── helpers.js
│   │   └── pdfGenerator.js
│   ├── uploads/
│   ├── .env.example
│   ├── .env.production
│   ├── render.yaml      # Render deployment config
│   ├── railway.json     # Railway deployment config
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── .env.example
│   ├── .env.production
│   ├── vercel.json      # Vercel deployment config
│   ├── package.json
│   ├── postcss.config.js
│   └── tailwind.config.js
│
├── DEPLOYMENT.md        # Full deployment guide
├── sample_certificates.xlsx
└── README.md
```

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from example:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/certificate_verification
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin@123
ADMIN_NAME=System Administrator
```

5. Seed admin user:
```bash
npm run seed
```

6. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Update `.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_NAME=Certificate Verification System
```

5. Start the development server:
```bash
npm start
```

## 📊 API Endpoints

### Authentication
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/login` | Admin login | Public |
| POST | `/api/auth/register` | Register new admin | Admin |
| GET | `/api/auth/me` | Get profile | Admin |
| GET | `/api/auth/verify` | Verify token | Admin |
| PUT | `/api/auth/password` | Update password | Admin |

### Certificates
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/certificates` | List all certificates | Admin |
| POST | `/api/certificates/create` | Create certificate | Admin |
| POST | `/api/certificates/upload` | Bulk upload | Admin |
| GET | `/api/certificates/stats` | Dashboard stats | Admin |
| GET | `/api/certificates/export` | Export as CSV | Admin |
| GET | `/api/certificates/verify/:id` | Verify certificate | Public |
| GET | `/api/certificates/download/:id` | Download PDF | Public |
| DELETE | `/api/certificates/:id` | Delete certificate | Admin |

## 📝 Excel File Format

For bulk upload, use the following column headers:

| Column | Required | Description | Example |
|--------|----------|-------------|---------|
| certificateId | No | Auto-generated if empty | CERT-2024-001 |
| studentName | Yes | Student's full name | John Doe |
| email | Yes | Valid email address | john@example.com |
| internshipDomain | Yes | Internship field | Web Development |
| startDate | Yes | YYYY-MM-DD format | 2024-01-01 |
| endDate | Yes | YYYY-MM-DD format | 2024-03-31 |

## 🖼️ Screenshots

### Home Page
Modern landing page with hero section and features overview.

### Admin Dashboard
Statistics cards, recent certificates, and domain distribution.

### Certificate Verification
Public page for verifying certificate authenticity.

### Certificate Details
Detailed view with download option and QR code.

## 🔐 Admin Login Credentials

Use the following credentials to access the admin dashboard:

| Field | Value |
|-------|-------|
| **URL** | `http://localhost:3000/login` |
| **Email** | `admin@example.com` |
| **Password** | `Admin@123` |

### How to Login:
1. Open the application in your browser
2. Click on **"Admin Login"** in the navigation bar
3. Enter the email: `admin@example.com`
4. Enter the password: `Admin@123`
5. Click **"Sign In"**

> **⚠️ Important:** Change these default credentials after first login in a production environment!

## 🛡️ Security Considerations

1. Change default admin credentials immediately
2. Use strong JWT secret in production (64+ characters)
3. Enable HTTPS in production
4. Configure proper CORS origins
5. Use environment variables for sensitive data
6. Regular backup of MongoDB database

## 🚀 Deployment

For detailed deployment instructions, see [DEPLOYMENT.md](DEPLOYMENT.md).

### Quick Deploy Links

| Platform | Type | Deploy |
|----------|------|--------|
| Render | Backend | [Deploy to Render](https://render.com/deploy) |
| Railway | Backend | [Deploy to Railway](https://railway.app/new) |
| Vercel | Frontend | [Deploy to Vercel](https://vercel.com/new) |
| MongoDB Atlas | Database | [Create Cluster](https://cloud.mongodb.com) |

### Environment Variables

#### Backend
| Variable | Required | Description |
|----------|----------|-------------|
| `NODE_ENV` | Yes | `development` or `production` |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | 64+ character random string |
| `FRONTEND_URL` | Yes | Frontend URL(s) for CORS |

#### Frontend
| Variable | Required | Description |
|----------|----------|-------------|
| `REACT_APP_API_URL` | Yes | Backend API URL |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 📧 Support

For support, create an issue in the repository.

---

Built with ❤️ using React, Node.js, and MongoDB
