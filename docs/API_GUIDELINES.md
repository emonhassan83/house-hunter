# House Hunter - REST API Specification & Guidelines

This document provides the complete API reference, endpoint contracts, request schemas, response formats, and error protocols for the **House Hunter** backend.

---

## 1. General Principles

- **Base URL**: `http://localhost:5000/api` (Local) or `https://<deployed-domain>/api` (Production)
- **Data Format**: All requests sending a body must include `Content-Type: application/json`. All responses return JSON.
- **Authentication**: Protected routes require an `Authorization` header containing a valid Bearer token:
  ```http
  Authorization: Bearer <jwt_token>
  ```
  *(Raw token strings without `Bearer ` prefix are also supported for backwards compatibility).*

---

## 2. Response Standard

### Success Envelope
```json
{
  "success": true,
  "message": "Human readable status description",
  "data": { ... } // or array [ ... ]
}
```

### Error Envelope
```json
{
  "message": "Error description",
  "stack": null // Stack trace included only in development mode
}
```

---

## 3. Endpoints

### 3.1 Authentication & User Management (`/api/user`)

#### Register User
- **Method**: `POST`
- **Route**: `/api/user/register`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "renter", // "owner" or "renter"
    "phoneNumber": "01712345678", // Must match BD format ^01\d{9}$
    "password": "SecurePassword123",
    "photoURL": "https://example.com/avatar.jpg"
  }
  ```
- **Response** (`201 Created`):
  ```json
  {
    "success": true,
    "message": "User created successfully",
    "token": "eyJhbGciOi...",
    "data": {
      "_id": "65b...",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "renter",
      "phoneNumber": "01712345678",
      "photoURL": "https://example.com/avatar.jpg"
    }
  }
  ```

#### Login User
- **Method**: `POST`
- **Route**: `/api/user/login`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "email": "jane@example.com",
    "password": "SecurePassword123"
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "success": true,
    "message": "User logged in successfully",
    "token": "eyJhbGciOi..."
  }
  ```

#### Get All Users
- **Method**: `GET`
- **Route**: `/api/user/all-users`
- **Access**: Protected (Bearer Token)
- **Response** (`200 OK`): Array of users with password hashes omitted.

#### Get Single User
- **Method**: `GET`
- **Route**: `/api/user/:id`
- **Access**: Protected (Bearer Token)
- **Response** (`200 OK`): User object excluding password.

#### Delete User
- **Method**: `DELETE`
- **Route**: `/api/user/:id`
- **Access**: Protected (Bearer Token)

---

### 3.2 House Owner Endpoints (`/api/house-owner`)

#### Get All Public Houses
- **Method**: `GET`
- **Route**: `/api/house-owner/all-owner-houses`
- **Access**: Public
- **Response** (`200 OK`): Returns all published houses populated with owner demographic information.

#### Get Houses by Owner
- **Method**: `GET`
- **Route**: `/api/house-owner/houses`
- **Access**: Protected (Owner)
- **Response** (`200 OK`): Returns houses owned exclusively by the authenticated user.

#### Get Single Owned House
- **Method**: `GET`
- **Route**: `/api/house-owner/house/:id`
- **Access**: Protected (Owner)

#### Add New House
- **Method**: `POST`
- **Route**: `/api/house-owner/add-house`
- **Access**: Protected (`role: owner`)
- **Request Body**:
  ```json
  {
    "name": "Green Villa Apartment",
    "address": "Road 12, Sector 4, Uttara",
    "city": "Dhaka",
    "bedrooms": 3,
    "bathrooms": 2,
    "roomSize": 1450,
    "picture": "https://example.com/house.jpg",
    "availabilityDate": "2026-11-01",
    "rentPerMonth": 25000,
    "phoneNumber": "01712345678",
    "description": "Spacious family apartment with south-facing balcony."
  }
  ```
- **Response** (`201 Created`): Returns newly persisted House record.

#### Update House
- **Method**: `PUT`
- **Route**: `/api/house-owner/edit-house/:houseId`
- **Access**: Protected (Ownership enforced)
- **Security**: Verifies `house.owner == req.user._id` before applying modifications.

#### Delete House
- **Method**: `DELETE`
- **Route**: `/api/house-owner/delete-house/:houseId`
- **Access**: Protected (Ownership enforced)
- **Security**: Rejects deletion attempt if caller does not own the property.

---

### 3.3 House Renter Endpoints (`/api/house-renter`)

#### Book a House
- **Method**: `POST`
- **Route**: `/api/house-renter/book-house/:houseId`
- **Access**: Protected (`role: renter`)
- **Rules**:
  - Max 2 active bookings per renter.
  - Property cannot be currently booked (`isBooked: false`).
- **Response** (`201 Created`):
  ```json
  {
    "success": true,
    "message": "House booked successfully!",
    "data": { ... }
  }
  ```

#### Get Renter's Bookings
- **Method**: `GET`
- **Route**: `/api/house-renter/bookings`
- **Access**: Protected (Renter)
- **Response** (`200 OK`): List of bookings belonging to `req.user.email` with populated house data.

#### Get Single Booking Details
- **Method**: `GET`
- **Route**: `/api/house-renter/bookings/:bookingId`
- **Access**: Protected (Renter)
- **Note**: Non-destructive lookup (does not delete booking).

#### Cancel Booking
- **Method**: `DELETE`
- **Route**: `/api/house-renter/cancel-booking/:bookingId`
- **Access**: Protected (Renter)
- **Behavior**: Verifies booking ownership, removes the reservation, and sets `house.isBooked = false`.
