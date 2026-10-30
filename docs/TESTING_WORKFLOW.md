# House Hunter - Testing & Verification Workflow

This document outlines testing workflows, manual verification steps, and API test cases for the **House Hunter** platform.

---

## 1. Automated Verification Checks

### Client Linting & Static Analysis
```bash
cd client
npm run lint
```
*Expected Result*: Exits cleanly with code 0, 0 errors, 0 warnings.

### Client Production Build
```bash
cd client
npm run build
```
*Expected Result*: Bundles HTML, CSS, and JS chunks cleanly in `client/dist/`.

### Dependency Security Audits
```bash
# In client
cd client
npm audit

# In server
cd ../server
npm audit
```
*Expected Result*: Both return `found 0 vulnerabilities`.

---

## 2. API Manual Test Scenarios with cURL

### 2.1 Register a House Owner
```bash
curl -X POST http://localhost:5000/api/user/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Rahim Ahmed",
    "email": "owner@example.com",
    "role": "owner",
    "phoneNumber": "01711223344",
    "password": "OwnerSecretPassword123",
    "photoURL": "https://example.com/avatar.jpg"
  }'
```

### 2.2 Login User & Extract Token
```bash
curl -X POST http://localhost:5000/api/user/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner@example.com",
    "password": "OwnerSecretPassword123"
  }'
```

### 2.3 Post a House (As Owner)
```bash
curl -X POST http://localhost:5000/api/house-owner/add-house \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <OWNER_TOKEN>" \
  -d '{
    "name": "Skyline Duplex",
    "address": "House 14, Road 5, Dhanmondi",
    "city": "Dhaka",
    "bedrooms": 4,
    "bathrooms": 3,
    "roomSize": 1800,
    "picture": "https://example.com/skyline.jpg",
    "availabilityDate": "2026-12-01",
    "rentPerMonth": 45000,
    "phoneNumber": "01711223344",
    "description": "Luxurious 4-bedroom duplex with modern kitchen."
  }'
```

### 2.4 Browse Available Houses (Public)
```bash
curl -X GET http://localhost:5000/api/house-owner/all-owner-houses
```

### 2.5 Book a House (As Renter)
```bash
curl -X POST http://localhost:5000/api/house-renter/book-house/<HOUSE_ID> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <RENTER_TOKEN>"
```

### 2.6 View Active Bookings (As Renter)
```bash
curl -X GET http://localhost:5000/api/house-renter/bookings \
  -H "Authorization: Bearer <RENTER_TOKEN>"
```

### 2.7 Cancel Booking (As Renter)
```bash
curl -X DELETE http://localhost:5000/api/house-renter/cancel-booking/<BOOKING_ID> \
  -H "Authorization: Bearer <RENTER_TOKEN>"
```
