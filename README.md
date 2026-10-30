# House Hunter - Residential Rental & Property Management Platform

[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.3.5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.21.2-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8.1.0-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.0.1-764ABC?style=for-the-badge&logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.3.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![DaisyUI](https://img.shields.io/badge/DaisyUI-3.9.4-5AD8E6?style=for-the-badge)](https://daisyui.com/)

**House Hunter** is a full-stack residential property rental platform connecting property owners with prospective tenants. It streamlines property listing, discovery, and room reservation with role-based access control (RBAC), multi-layer authorization checks, and booking governance rules.

---

## 🌟 Core Personas & Features

### 🏡 House Owner
- **Property Listing**: Create new listings with attributes including room size, bed/bath count, monthly rent, availability date, address, and imagery.
- **Listing Management**: View all owned properties in an authenticated dashboard with live occupancy statuses.
- **Update & Delete**: Modify rental information or delete listings with enforced ownership safeguards.

### 🔑 House Renter
- **Property Discovery**: Explore available houses through a responsive visual catalog with pricing and availability details.
- **Booking Management**: Book residential spaces in real-time.
- **Anti-Hoarding Policy**: Built-in enforcement capping active bookings to a maximum of **two houses** per renter.
- **Booking Cancellation**: Instantly cancel active bookings, immediately freeing up the property for other renters.

---

## 🏗️ Technology Stack

| Layer | Technologies & Tools |
| :--- | :--- |
| **Frontend Framework** | React 18, Vite 8 (SPA bundler) |
| **State & Data Fetching** | Redux Toolkit (RTK Query), Redux Persist (Local Storage) |
| **Routing & UI** | React Router 7 (`createBrowserRouter`), Tailwind CSS, DaisyUI 3 |
| **Forms & Feedback** | React Hook Form, React Hot Toast, React Helmet Async, React Spinners |
| **Backend API** | Node.js, Express.js 4 (REST API) |
| **Database & ODM** | MongoDB, Mongoose 8.x |
| **Authentication & Security** | JWT (`jsonwebtoken`), Bcrypt password hashing, RBAC middleware |
| **Quality & Vulnerability** | 0 audit vulnerabilities across client & server, strict ESLint enforcement |

---

## 📚 Technical Documentation

Detailed architectural and developer guides are maintained in the [`docs/`](./docs/) directory:

- 📐 [**System Architecture**](./docs/ARCHITECTURE.md) - System topology, data models (ERD), and component design.
- 📡 [**API Guidelines**](./docs/API_GUIDELINES.md) - REST API routes, request payloads, response envelopes, and error handling.
- 🔐 [**Authentication & RBAC**](./docs/AUTHENTICATION.md) - JWT lifecycle, header propagation, route guards, and IDOR prevention.
- 💻 [**Local Development**](./docs/DEVELOPMENT.md) - Local setup, environment configuration, and execution commands.
- 📁 [**Folder Structure**](./docs/FOLDER_STRUCTURE.md) - Directory layout and code conventions for client and server.
- 🛡️ [**Security & Audit**](./docs/SECURITY.md) - Zero-vulnerability posture, audit remediation history, and access control models.

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher (Node v20+ recommended)
- **npm**: v9.0.0 or higher
- **MongoDB**: Local MongoDB instance or MongoDB Atlas connection URI

---

### 1. Backend Setup (`server/`)

```bash
cd server

# Install dependencies
npm install

# Configure environment variables
# Create a .env file with the following variables:
# PORT=5000
# MONGODB_URL=mongodb://localhost:27017/house-hunter (or your MongoDB Atlas connection string)
# JWT_SECRET=your_secure_random_jwt_secret_key

# Run the development server
npm run server
# or production start
npm start
```

> The server will start on `http://localhost:5000`.

---

### 2. Frontend Setup (`client/`)

```bash
cd ../client

# Install dependencies
npm install

# Configure environment variables
# Create a .env file with:
# VITE_SERVER_URL=http://localhost:5000

# Start Vite development server
npm run dev
```

> The client will be available at `http://localhost:5173`.

---

## 📡 REST API Summary

### Authentication & Users (`/api/user`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/user/register` | Public | Register a new user (`owner` or `renter`) |
| `POST` | `/api/user/login` | Public | Authenticate user & return signed JWT |
| `GET` | `/api/user/all-users` | Protected | List all users (excluding password hashes) |
| `GET` | `/api/user/:id` | Protected | Retrieve single user demographic data |
| `DELETE` | `/api/user/:id` | Protected | Remove user account |

### House Owner (`/api/house-owner`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/house-owner/all-owner-houses` | Public | Retrieve all published house listings |
| `GET` | `/api/house-owner/houses` | Owner | List houses owned by authenticated user |
| `GET` | `/api/house-owner/house/:id` | Owner | Retrieve single owned house details |
| `POST` | `/api/house-owner/add-house` | Owner | Publish a new house listing |
| `PUT` | `/api/house-owner/edit-house/:houseId` | Owner (IDOR Guard) | Update house details (ownership validated) |
| `DELETE` | `/api/house-owner/delete-house/:houseId` | Owner (IDOR Guard) | Delete house listing (ownership validated) |

### House Renter (`/api/house-renter`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/house-renter/book-house/:houseId` | Renter | Book a house (max 2 active bookings enforced) |
| `GET` | `/api/house-renter/bookings` | Renter | List bookings belonging to authenticated user |
| `GET` | `/api/house-renter/bookings/:bookingId` | Renter | Retrieve specific booking details (non-destructive) |
| `DELETE` | `/api/house-renter/cancel-booking/:bookingId` | Renter | Cancel booking & release house availability |

---

## 🛡️ Security Hardening & Quality Highlights

- **Zero Known Vulnerabilities**: 100% clean `npm audit` across all dependencies with overrides resolving legacy transitive CVEs (`tar`, `esbuild`, `express`, `mongoose`).
- **Strict IDOR Safeguards**: Direct object reference attacks on house updates, deletions, and booking cancellations are prevented via ownership validation against the authenticated token.
- **Sensitive Data Filtering**: MongoDB queries explicitly suppress passwords using `.select("-password")`.
- **Automatic Auth Propagation**: Client RTK Query `baseApi` dynamically injects `Authorization: Bearer <token>` on all outbound API requests.
- **Non-Destructive Safe Reads**: Corrected HTTP method semantic errors, guaranteeing read endpoints (`GET`) never mutate or delete database entities.

---

## 📄 License
This project is licensed under the [ISC License](https://opensource.org/licenses/ISC).
