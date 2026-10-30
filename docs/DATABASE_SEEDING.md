# House Hunter - Database Schema & Data Models

This guide documents the **MongoDB** database schemas, Mongoose models, validation constraints, and initial sample records for **House Hunter**.

---

## 1. Mongoose Collections & Schema Overview

House Hunter utilizes three primary collections in MongoDB:

1. **`users`** (`User` model) - Stores user profiles, credentials, and roles (`owner`, `renter`).
2. **`houses`** (`House` model) - Stores property listings created by owners.
3. **`bookinghouses`** (`BookingHouse` model) - Stores reservation records booked by renters.

---

## 2. Model Specifications

### 2.1 User Model (`server/models/userModel.js`)

| Field | Type | Validation / Constraints | Description |
| :--- | :--- | :--- | :--- |
| `name` | String | Required | Full name of the user |
| `email` | String | Required, Unique, Lowercase | User email address (primary identity) |
| `role` | String | Required, Enum: `['owner', 'renter']` | User account role |
| `phoneNumber` | String | Required | BD phone number format (`^01\d{9}$`) |
| `password` | String | Required | Hashed via bcrypt (10 rounds) in pre-save hook |
| `photoURL` | String | Required | Avatar image URL |
| `createdAt` / `updatedAt` | Date | Auto-generated | Timestamps |

### 2.2 House Model (`server/models/ownerHouseModel.js`)

| Field | Type | Validation / Constraints | Description |
| :--- | :--- | :--- | :--- |
| `name` | String | Required | Property title/name |
| `address` | String | Required | Street address |
| `city` | String | Required | City location (e.g. Dhaka, Chittagong) |
| `bedrooms` | Number | Required | Count of bedrooms |
| `bathrooms` | Number | Required | Count of bathrooms |
| `roomSize` | Number | Required | Square footage / room size in sqft |
| `picture` | String | Required | Property image URL or base64 |
| `availabilityDate` | Date | Required | Date when property becomes available |
| `rentPerMonth` | Number | Required | Monthly rental cost |
| `phoneNumber` | String | Required, Regex `^01\d{9}$` | Contact phone number |
| `description` | String | Required | Detailed description of house features |
| `isBooked` | Boolean | Default: `false` | Occupancy / booking status |
| `owner` | ObjectId | Ref: `User` | Foreign key referencing the listing owner |
| `createdAt` / `updatedAt` | Date | Auto-generated | Timestamps |

### 2.3 BookingHouse Model (`server/models/renterBookingModel.js`)

| Field | Type | Validation / Constraints | Description |
| :--- | :--- | :--- | :--- |
| `name` | String | Required | Name of the renter |
| `email` | String | Required | Email address of the renter |
| `phoneNumber` | String | Required | Contact phone number |
| `bookedHouses` | Array of ObjectId | Ref: `House` | References to the reserved property |
| `createdAt` / `updatedAt` | Date | Auto-generated | Timestamps |

---

## 3. Initial Sample Data

To quickly test the platform, you can seed sample accounts:

### Sample House Owner
```json
{
  "name": "Arif Chowdhury",
  "email": "owner@househunter.com",
  "role": "owner",
  "phoneNumber": "01711223344",
  "password": "Password123",
  "photoURL": "https://i.ibb.co/WGJ6J0H/student.png"
}
```

### Sample House Renter
```json
{
  "name": "Fatima Begum",
  "email": "renter@househunter.com",
  "role": "renter",
  "phoneNumber": "01811223344",
  "password": "Password123",
  "photoURL": "https://i.ibb.co/WGJ6J0H/student.png"
}
```
