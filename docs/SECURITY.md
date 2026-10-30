# House Hunter - Security Architecture & Audit Report

This document details the security posture, access control models, threat mitigation, and vulnerability remediation history of the **House Hunter** platform.

---

## 1. Security Architecture Overview

House Hunter adheres to defense-in-depth principles:

1. **Authentication Boundary**: All state-modifying endpoints require a validated JWT issued by the server.
2. **Role-Based Access Control (RBAC)**: Distinct permissions for `owner` and `renter` roles prevent privilege escalation.
3. **Insecure Direct Object Reference (IDOR) Protections**: Every resource mutation (house update/delete, booking cancellation) verifies that the authenticated user owns the target entity before executing database operations.
4. **Data Sanitization**: Passwords are saved only as one-way salted bcrypt hashes and are stripped from read queries.
5. **Zero Vulnerability Baseline**: Both `client` and `server` dependencies maintain 0 known vulnerabilities via active package curation and targeted overrides.

---

## 2. Threat Mitigations & Safeguards

### 2.1 IDOR Prevention on House Modifications
* **Vulnerability Vector**: An authenticated user could submit `DELETE /api/house-owner/delete-house/:houseId` or `PUT /api/house-owner/edit-house/:houseId` targeting a property owned by someone else.
* **Mitigation**:
  ```javascript
  const house = await House.findById(houseId);
  if (!house) {
    res.status(404);
    throw new Error("House not found!");
  }
  if (house.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Unauthorized: You do not own this house!");
  }
  ```

### 2.2 IDOR Prevention on Booking Cancellations
* **Vulnerability Vector**: A renter could invoke `DELETE /api/house-renter/cancel-booking/:bookingId` for a reservation made by another tenant.
* **Mitigation**: Verified `booking.email === req.user.email` prior to canceling the reservation and resetting `house.isBooked = false`.

### 2.3 Non-Destructive Data Retrieval
* **Issue Resolved**: Corrected an endpoint where `GET /api/house-renter/bookings/:bookingId` erroneously called `findOneAndDelete`, causing data loss on simple read actions. It now safely performs a non-destructive `findById`.

### 2.4 Sensitive Credential Stripping
* In `userController.js`, user queries explicitly apply `.select("-password")` to ensure password hashes are never exposed over the wire in user lists or profile endpoints.

---

## 3. Dependency Vulnerability Resolution History

| Component | Initial Status | Root Cause | Remediated Status |
| :--- | :--- | :--- | :--- |
| **Client** | 63 vulnerabilities (6 critical, 36 high) | Outdated `firebase`, `protobufjs`, `axios`, `react-router-dom`, `vite` < 5.x | **0 vulnerabilities** |
| **Server** | 16 vulnerabilities (3 critical, 9 high) | Deprecated `tar` in `node-pre-gyp`, outdated `express`, `mongoose` | **0 vulnerabilities** |
| **Malicious / Protestware Package** | Flagged in audit | `sweetalert2` (GHSA-mrr8-v49w-3333, protestware with unauthorized side effects) | **Removed & resolved** |

---

## 4. Input Validation & Data Integrity

- **Phone Numbers**: Validated via regular expression `^01\d{9}$` ensuring compliant 11-digit Bangladeshi mobile numbers.
- **Emails**: Required, unique indexes enforced at MongoDB database level.
- **Booking Constraints**: Hard limit of maximum 2 concurrent bookings per renter enforced at the controller layer (`countDocuments({ email: user.email }) < 2`).

