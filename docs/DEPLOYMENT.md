# House Hunter - Deployment Guide

This document describes how to deploy the **House Hunter** client and server to cloud environments (e.g., Vercel, Render, Railway, or VPS).

---

## 1. Architecture & Deployment Topology

```mermaid
graph LR
    User["End User Browser"]
    Vercel["Frontend: Vercel / Netlify (Static SPA)"]
    API["Backend: Vercel Serverless / Render / Railway (Express)"]
    Atlas[("Database: MongoDB Atlas")]

    User -->|HTTPS| Vercel
    Vercel -->|REST API Calls (CORS)| API
    API -->|Mongoose Connection String| Atlas
```

---

## 2. Server Deployment (Express on Vercel / Render / Railway)

### 2.1 Vercel Serverless Deployment
The repository includes [`server/vercel.json`](file:///d:/Level%202%20Dev/portfolio-project/others/house-hunter/server/vercel.json) pre-configured to route requests to `index.js`:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "index.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "index.js"
    }
  ]
}
```

### 2.2 Environment Variables (Production)
Configure the following environment variables in your server hosting dashboard:

| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Listening port (handled dynamically in serverless) | `5000` |
| `MONGODB_URL` | MongoDB Atlas cluster connection URI | `mongodb+srv://<user>:<password>@cluster0.mongodb.net/house-hunter?retryWrites=true&w=majority` |
| `JWT_SECRET` | Strong cryptographic secret for signing JWTs | `6f09f94e750e9a18776d...` |

---

## 3. Client Deployment (Vite SPA on Vercel / Netlify)

### 3.1 Build Command & Output
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

### 3.2 Environment Variables (Production)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_SERVER_URL` | URL of the deployed backend API | `https://house-hunter-server-rho.vercel.app` |

### 3.3 SPA Routing Redirect (Single-Page Application)
For Vercel or Netlify, ensure client-side routing routes all requests to `index.html`:

**`client/vercel.json`** (optional):
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```
