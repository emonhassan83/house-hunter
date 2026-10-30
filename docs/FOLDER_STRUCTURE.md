# House Hunter - Project & Folder Structure

This document outlines the directory structure and organization of the **House Hunter** full-stack repository.

---

## 1. Top-Level Repository Layout

```
house-hunter/
├── client/                 # React 18 frontend (Vite SPA)
├── server/                 # Express.js REST API backend
├── docs/                   # Engineering documentation
├── .gitignore              # Unified monorepo ignore rules
└── README.md               # Primary project documentation & onboarding
```

---

## 2. Client-Side Structure (`client/`)

```
client/
├── dist/                   # Production build distribution output
├── public/                 # Static public assets (Vite logo, favicon)
├── src/
│   ├── assets/             # SVGs, brand assets, and 404 illustrations
│   ├── components/         # Reusable presentation components
│   │   ├── house/          # HouseCard and rental property listing items
│   │   ├── Loader/         # Loading spinner indicators
│   │   └── Shared/         # Global shared components
│   │       ├── Container/  # Centered responsive container wrapper
│   │       ├── Footer/     # App-wide footer
│   │       └── Navbar/     # Main navigation header with role-aware actions
│   ├── layout/             # Route layout shells
│   │   ├── DashboardLayout.jsx # Authenticated user dashboard layout
│   │   └── MainLayout.jsx      # Public navigation & footer shell
│   ├── pages/              # Primary route views
│   │   ├── ErrorPage/      # 404 and unhandled routing error page
│   │   ├── Home/           # Landing page & property showcase
│   │   ├── Login/          # User authentication sign-in page
│   │   └── Signup/         # User registration form with role selection
│   ├── redux/              # Global state management
│   │   ├── api/            # RTK Query API slice definitions
│   │   │   └── baseApi.js  # Base API client with Bearer auth headers
│   │   ├── features/       # Feature-specific state and API endpoints
│   │   │   ├── auth/       # Auth slice & auth mutation endpoints
│   │   │   ├── ownerHouse/ # Owner property CRUD queries & mutations
│   │   │   └── renterBooking/ # Renter booking query definitions
│   │   └── store.js        # Configured Redux store with redux-persist
│   ├── routes/             # Client-side router configuration
│   │   ├── PrivateRoutes.jsx # Route guard verifying active JWT
│   │   └── Routes.jsx      # React Router 7 route definitions
│   ├── utils/              # Client utility functions
│   │   └── verifyToken.js  # jwt-decode token payload extractor
│   ├── App.css
│   ├── App.jsx             # Template root component
│   ├── index.css           # Tailwind CSS directives & global rules
│   └── main.jsx            # Application entry point with Providers
├── .env                    # Client environment configuration
├── .eslintrc.cjs           # ESLint configuration
├── index.html              # Single-page application HTML entry
├── package.json            # Client dependencies, scripts & overrides
├── postcss.config.js       # PostCSS configuration for Tailwind CSS
├── tailwind.config.js      # Tailwind CSS & DaisyUI theme configuration
└── vite.config.js          # Vite bundler configuration
```

---

## 3. Server-Side Structure (`server/`)

```
server/
├── config/                 # Server configuration modules
│   ├── dbConnect.js        # Async Mongoose connection handler
│   └── jwtToken.js         # JWT signing helper utility
├── controller/             # Business logic & request orchestration
│   ├── ownerHouseController.js    # House CRUD & ownership validation
│   ├── renterBookingController.js # Booking creation, query & cancel
│   └── userController.js          # User registration, login & profile
├── middleware/             # Express middlewares
│   ├── authMiddleware.js   # JWT token extractor, validator & RBAC
│   └── errorHandler.js     # Centralized 404 & 500 error handlers
├── models/                 # Mongoose schemas & data models
│   ├── ownerHouseModel.js  # House property schema
│   ├── renterBookingModel.js # Reservation schema
│   └── userModel.js        # User schema with bcrypt pre-save hook
├── routes/                 # Express router endpoint definitions
│   ├── authRoutes.js       # User & auth routes (/api/user)
│   ├── onwerHouseRoutes.js # Owner property routes (/api/house-owner)
│   └── renterBookingRoutes.js # Renter booking routes (/api/house-renter)
├── .env                    # Server secrets & port configurations
├── index.js                # Express app initialization & server entry
├── package.json            # Server dependencies, scripts & overrides
└── vercel.json             # Vercel serverless deployment config
```
