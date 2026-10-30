# House Hunter - Local Development Guide

This guide describes how to configure, run, debug, and build the **House Hunter** client and server locally.

---

## 1. Prerequisites

- **Node.js**: `v18.0.0` or higher (`v20+` recommended)
- **npm**: `v9.0.0` or higher
- **MongoDB**: Local MongoDB instance running on `mongodb://localhost:27017` or a MongoDB Atlas URI

---

## 2. Environment Configuration

### 2.1 Server Configuration (`server/.env`)

Create a `.env` file in the `server/` directory:

```env
PORT=5000
MONGODB_URL=mongodb://localhost:27017/house-hunter
JWT_SECRET=super_secret_jwt_random_key_here_at_least_32_characters
```

### 2.2 Client Configuration (`client/.env`)

Create a `.env` file in the `client/` directory:

```env
VITE_SERVER_URL=http://localhost:5000
```

---

## 3. Installation & Execution

### 3.1 Start the Server

```bash
cd server

# Install dependencies
npm install

# Start development server with auto-reload (nodemon)
npm run server

# Or run standard node process
npm start
```
The server will bind to `http://localhost:5000`.

### 3.2 Start the Client

```bash
cd client

# Install dependencies
npm install

# Start Vite dev server with Hot Module Replacement (HMR)
npm run dev
```
The client application will run at `http://localhost:5173`.

---

## 4. Verification & Quality Checks

### Client Linting & Code Quality
```bash
cd client
npm run lint
```
*Note: Configured with strict ESLint rules (0 errors, 0 warnings).*

### Client Production Build
```bash
cd client
npm run build
```
Generates production-ready, minified static assets in `client/dist/`.

### Dependency Vulnerability Audit
```bash
# In client
cd client
npm audit

# In server
cd ../server
npm audit
```
*Both packages maintain zero known vulnerabilities.*
