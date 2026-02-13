# 🚀 Deployment Guide

Complete guide for deploying the Certificate Verification System to production.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [MongoDB Atlas Setup](#mongodb-atlas-setup)
3. [Backend Deployment](#backend-deployment)
   - [Deploy to Render](#deploy-to-render)
   - [Deploy to Railway](#deploy-to-railway)
4. [Frontend Deployment](#frontend-deployment)
   - [Deploy to Vercel](#deploy-to-vercel)
5. [Post-Deployment Configuration](#post-deployment-configuration)
6. [Custom Domain Setup](#custom-domain-setup)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before deploying, ensure you have:

- [ ] GitHub account with your code pushed to a repository
- [ ] MongoDB Atlas account (free tier available)
- [ ] Render, Railway, or similar account for backend
- [ ] Vercel account for frontend
- [ ] Custom domain (optional)

---

## MongoDB Atlas Setup

### Step 1: Create MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Verify your email

### Step 2: Create a Cluster

1. Click **"Build a Database"**
2. Select **"FREE" (Shared)** tier
3. Choose your cloud provider (AWS recommended)
4. Select a region close to your users
5. Name your cluster (e.g., `certificate-cluster`)
6. Click **"Create Cluster"**

### Step 3: Configure Database Access

1. Go to **"Database Access"** in the sidebar
2. Click **"Add New Database User"**
3. Choose **"Password"** authentication
4. Set username and generate a secure password
5. Note down credentials (you'll need them)
6. Set privileges to **"Read and write to any database"**
7. Click **"Add User"**

### Step 4: Configure Network Access

1. Go to **"Network Access"** in the sidebar
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"** (0.0.0.0/0)
   - Note: For production, you may want to restrict to specific IPs
4. Click **"Confirm"**

### Step 5: Get Connection String

1. Go to **"Database"** > **"Connect"**
2. Select **"Connect your application"**
3. Select Driver: **Node.js**, Version: **5.5 or later**
4. Copy the connection string:
   ```
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority
   ```
5. Replace:
   - `<username>` with your database username
   - `<password>` with your database password
   - `<database>` with `certificate_verification`

**Example:**
```
mongodb+srv://admin:MySecurePass123@certificate-cluster.abc123.mongodb.net/certificate_verification?retryWrites=true&w=majority
```

---

## Backend Deployment

### Deploy to Render

[Render](https://render.com) offers free tier hosting for web services.

#### Step 1: Create Render Account

1. Go to [render.com](https://render.com)
2. Sign up with GitHub

#### Step 2: Create Web Service

1. Click **"New +"** > **"Web Service"**
2. Connect your GitHub repository
3. Select the repository containing your code

#### Step 3: Configure Service

| Setting | Value |
|---------|-------|
| Name | `certificate-verification-api` |
| Region | Closest to your users |
| Branch | `main` |
| Root Directory | `backend` |
| Runtime | `Node` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | `Free` (or paid for better performance) |

#### Step 4: Set Environment Variables

Click **"Advanced"** and add environment variables:

```
NODE_ENV=production
PORT=10000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/certificate_verification
JWT_SECRET=your-64-character-random-secret
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://your-frontend.vercel.app
ADMIN_EMAIL=admin@yourcompany.com
ADMIN_PASSWORD=SecurePassword123!
ADMIN_NAME=System Administrator
```

#### Step 5: Deploy

1. Click **"Create Web Service"**
2. Wait for deployment to complete (5-10 minutes)
3. Note your backend URL: `https://your-app.onrender.com`

#### Step 6: Seed Admin User

After deployment, run the admin seeder:

1. Go to your service in Render
2. Click **"Shell"** tab
3. Run: `node scripts/seedAdmin.js`

---

### Deploy to Railway

[Railway](https://railway.app) is an alternative with easy GitHub integration.

#### Step 1: Create Railway Account

1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub

#### Step 2: Create New Project

1. Click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. Select your repository

#### Step 3: Configure Service

1. Click on the service
2. Go to **"Settings"**
3. Set **Root Directory**: `backend`
4. Set **Start Command**: `npm start`

#### Step 4: Set Environment Variables

Go to **"Variables"** tab and add:

```
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/certificate_verification
JWT_SECRET=your-64-character-random-secret
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://your-frontend.vercel.app
ADMIN_EMAIL=admin@yourcompany.com
ADMIN_PASSWORD=SecurePassword123!
ADMIN_NAME=System Administrator
```

#### Step 5: Deploy

1. Railway auto-deploys on push
2. Click **"Generate Domain"** to get your URL
3. Note your backend URL: `https://your-app.railway.app`

---

## Frontend Deployment

### Deploy to Vercel

[Vercel](https://vercel.com) is the recommended platform for React apps.

#### Step 1: Create Vercel Account

1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub

#### Step 2: Import Project

1. Click **"Add New..."** > **"Project"**
2. Import your GitHub repository

#### Step 3: Configure Project

| Setting | Value |
|---------|-------|
| Framework Preset | Create React App |
| Root Directory | `frontend` |
| Build Command | `npm run build` |
| Output Directory | `build` |
| Install Command | `npm install` |

#### Step 4: Set Environment Variables

Add environment variables:

| Name | Value |
|------|-------|
| `REACT_APP_API_URL` | `https://your-backend.onrender.com/api` |
| `REACT_APP_NAME` | `Certificate Verification System` |

#### Step 5: Deploy

1. Click **"Deploy"**
2. Wait for deployment (2-5 minutes)
3. Note your frontend URL: `https://your-app.vercel.app`

#### Step 6: Update Backend CORS

Go back to your backend deployment and update `FRONTEND_URL` to include your Vercel URL.

---

## Post-Deployment Configuration

### 1. Verify Deployment

Test your deployment:

```bash
# Check backend health
curl https://your-backend.onrender.com/api/health

# Expected response:
# {"status":"OK","message":"Certificate Verification System API is running"}
```

### 2. Create Admin User

If not done during deployment:

```bash
# Using Railway or Render shell
node scripts/seedAdmin.js
```

### 3. Test Login

1. Go to your frontend URL
2. Click "Admin Login"
3. Login with admin credentials

### 4. Verify Certificate Upload

1. Login as admin
2. Try uploading a test certificate
3. Verify the certificate using the public verification page

---

## Custom Domain Setup

### For Frontend (Vercel)

1. Go to Project Settings > Domains
2. Add your custom domain
3. Update DNS records:
   ```
   Type: CNAME
   Name: www (or @)
   Value: cname.vercel-dns.com
   ```
4. Wait for DNS propagation (up to 48 hours)

### For Backend (Render)

1. Go to Service Settings > Custom Domain
2. Add your domain (e.g., `api.yourdomain.com`)
3. Update DNS records as shown
4. Wait for SSL certificate provisioning

### Update CORS

After setting up custom domains, update `FRONTEND_URL` in backend:

```
FRONTEND_URL=https://yourdomain.com,https://www.yourdomain.com,https://your-app.vercel.app
```

---

## Troubleshooting

### Backend Issues

#### "Cannot connect to MongoDB"

- Verify MongoDB Atlas Network Access allows your IP
- Check connection string format
- Ensure password doesn't contain special characters that need encoding

#### "CORS Error"

- Add frontend URL to `FRONTEND_URL` environment variable
- Ensure URL doesn't have trailing slash
- Restart backend after changing environment variables

#### "JWT Error"

- Verify `JWT_SECRET` is set correctly
- Ensure secret is at least 32 characters

### Frontend Issues

#### "Network Error" or "API not responding"

- Check `REACT_APP_API_URL` is correct
- Ensure it points to `/api` (not just the domain)
- Verify backend is running and accessible

#### "Build Failed"

- Check for missing dependencies
- Verify all environment variables are set
- Check build logs for specific errors

### Database Issues

#### "Database Connection Timeout"

1. Check MongoDB Atlas status
2. Verify network access is configured
3. Try connecting with MongoDB Compass first

#### "Authentication Failed"

- Double-check username and password
- Ensure user has correct permissions
- URL-encode special characters in password

---

## Environment Variables Reference

### Backend (.env)

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `NODE_ENV` | Yes | Environment mode | `production` |
| `PORT` | No | Server port | `5000` |
| `MONGODB_URI` | Yes | MongoDB connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Yes | JWT signing secret | 64+ character string |
| `JWT_EXPIRES_IN` | No | Token expiration | `7d` |
| `FRONTEND_URL` | Yes | Allowed CORS origins | `https://app.com` |
| `ADMIN_EMAIL` | No | Initial admin email | `admin@company.com` |
| `ADMIN_PASSWORD` | No | Initial admin password | `SecurePass123!` |

### Frontend (.env)

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `REACT_APP_API_URL` | Yes | Backend API URL | `https://api.com/api` |
| `REACT_APP_NAME` | No | App display name | `Certificate Verification` |

---

## Production Checklist

Before going live:

- [ ] MongoDB Atlas is configured with proper security
- [ ] Strong JWT secret is generated (64+ characters)
- [ ] Admin credentials are changed from defaults
- [ ] CORS is configured with exact frontend URLs
- [ ] Rate limiting is enabled
- [ ] Health check endpoint is accessible
- [ ] SSL is enabled (automatic on Vercel/Render)
- [ ] Error logging is configured
- [ ] Backup strategy for database is in place

---

## Support

For issues with deployment:

1. Check the troubleshooting section above
2. Review platform-specific documentation:
   - [Render Docs](https://render.com/docs)
   - [Railway Docs](https://docs.railway.app)
   - [Vercel Docs](https://vercel.com/docs)
   - [MongoDB Atlas Docs](https://docs.atlas.mongodb.com)

---

## Security Best Practices

1. **Never commit `.env` files** to version control
2. **Use strong passwords** for database and admin accounts
3. **Enable 2FA** on all platform accounts
4. **Restrict MongoDB access** to specific IPs when possible
5. **Rotate JWT secrets** periodically
6. **Monitor logs** for suspicious activity
7. **Keep dependencies updated** for security patches
