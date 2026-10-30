# House Hunter - System Architecture & Engineering Blueprint

This document outlines the software architecture, data models, component interactions, and state transitions governing the **House Hunter** residential rental application.

---

## 1. High-Level System Architecture

House Hunter operates as a decoupled, multi-tier web application comprising a **React 18** client (built with Vite, Tailwind CSS, DaisyUI, and Redux Toolkit) communicating over HTTP/JSON with an **Express.js** REST API backed by **MongoDB** via Mongoose.

```mermaid
graph TD
    Client["Client: React 18 SPA (Vite, Redux Toolkit, DaisyUI)"]
    Server["API Server: Node.js / Express.js REST API"]
    DB[("MongoDB Database (Mongoose ODM)")]

    Client -->|HTTP / REST (JSON) + Bearer JWT| Server
    Server -->|Mongoose Queries & Aggregations| DB
```

---

## 2. Layered Architecture (Server-Side)

The backend is structured into clear architectural layers ensuring separation of concerns:

1. **Routing Layer (`server/routes/`)**:
   - Declares RESTful URL paths and HTTP verbs.
   - Attaches middleware for authentication and route protection.
2. **Middleware Layer (`server/middleware/`)**:
   - `authMiddleware.js`: Validates incoming JWT tokens, parses the subject identity, and binds the authenticated user record to `req.user`.
   - `errorHandler.js`: Intercepts unhandled errors, formats clean JSON responses, and sanitizes stack traces in production.
3. **Controller Layer (`server/controller/`)**:
   - Contains business logic, ownership enforcement (IDOR prevention), and operational constraints (e.g., maximum booking quota).
4. **Data Access & Modeling (`server/models/`)**:
   - Defines Mongoose schemas, types, validation rules, and pre-save lifecycle hooks (e.g., password hashing with bcrypt).
5. **Configuration Layer (`server/config/`)**:
   - Database connection management (`dbConnect.js`) and JWT token utilities (`jwtToken.js`).

---

## 3. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USER ||--o{ HOUSE : owns
    USER ||--o{ BOOKING_HOUSE : reserves
    HOUSE ||--o{ BOOKING_HOUSE : "referenced in"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string role "enum: owner, renter"
        string phoneNumber "BD format: 01xxxxxxxxx"
        string password "bcrypt hash"
        string photoURL
        Date createdAt
        Date updatedAt
    }

    HOUSE {
        ObjectId _id PK
        string name
        string address
        string city
        number bedrooms
        number bathrooms
        number roomSize
        string picture
        Date availabilityDate
        number rentPerMonth
        string phoneNumber
        string description
        boolean isBooked "default: false"
        ObjectId owner FK "ref: User"
        Date createdAt
        Date updatedAt
    }

    BOOKING_HOUSE {
        ObjectId _id PK
        string name
        string email
        string phoneNumber
        ObjectIdArray bookedHouses FK "ref: House"
        Date createdAt
        Date updatedAt
    }
```

---

## 4. Role-Based Access Control (RBAC) & Persona Flows

### House Owner Flow
1. **Registration/Login**: Authenticates with `role: "owner"`.
2. **Listing Creation**: Invokes `POST /api/house-owner/add-house`. Controller validates `req.user.role === "owner"` and binds `owner: req.user._id`.
3. **Listing Management**: Can view owned houses (`GET /api/house-owner/houses`) or update/delete them with strict ownership verification.

### House Renter Flow
1. **Registration/Login**: Authenticates with `role: "renter"`.
2. **Discovery**: Accesses public property catalog (`GET /api/house-owner/all-owner-houses`).
3. **Booking**: Invokes `POST /api/house-renter/book-house/:houseId`.
   - **Booking Cap**: Controller verifies that active bookings for the renter's email do not exceed 2.
   - **Concurrency / State**: Sets `house.isBooked = true` and creates the `BookingHouse` record.
4. **Booking Lifecycle**: Renter can view their reservations (`GET /api/house-renter/bookings`) or cancel them (`DELETE /api/house-renter/cancel-booking/:bookingId`), reverting `isBooked` to `false`.

---

## 5. Sequence Diagram: House Booking Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Renter as House Renter
    participant Client as React Client (RTK Query)
    participant Server as Express Server
    participant Auth as Auth Middleware
    participant DB as MongoDB

    Renter->>Client: Click "Book House"
    Client->>Server: POST /api/house-renter/book-house/:houseId [Bearer JWT]
    Server->>Auth: Verify JWT & fetch user
    Auth-->>Server: req.user (role: renter)
    Server->>DB: Count existing bookings for email
    DB-->>Server: count (must be < 2)
    Server->>DB: Find house by houseId
    DB-->>Server: house (must be isBooked == false)
    Server->>DB: Update house (isBooked = true)
    Server->>DB: Create BookingHouse record
    DB-->>Server: Saved booking
    Server-->>Client: 201 Created { success: true, data: booking }
    Client-->>Renter: Display Success Notification
```
