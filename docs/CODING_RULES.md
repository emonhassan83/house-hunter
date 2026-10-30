# House Hunter - Coding Standards & Engineering Rules

This document specifies the JavaScript/React conventions, error-handling patterns, and security best practices for all contributors to **House Hunter**.

---

## 1. General Principles

1. **Security by Default**:
   - Always hash passwords with bcrypt in pre-save hooks.
   - Never expose raw password hashes or sensitive fields in API responses (use `.select("-password")`).
   - Validate token identity against resource ownership on all update/delete mutations to prevent IDOR vulnerabilities.
2. **Predictable REST Conventions**:
   - `GET` requests MUST be non-destructive and safe (read-only).
   - Use standard HTTP status codes (`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `500 Internal Server Error`).
3. **Async Safety**:
   - Wrap async Express route handlers using `express-async-handler` to prevent unhandled promise rejections.
   - Always `await` Mongoose connection routines and database mutations.

---

## 2. Server Conventions

### Controller Pattern:
```javascript
const asyncHandler = require("express-async-handler");
const House = require("../models/ownerHouseModel");

const deleteHouse = asyncHandler(async (req, res) => {
  const { houseId } = req.params;
  const ownerId = req.user._id;

  const house = await House.findById(houseId);
  if (!house) {
    res.status(404);
    throw new Error("House not found!");
  }

  // Enforce ownership check
  if (house.owner.toString() !== ownerId.toString()) {
    res.status(403);
    throw new Error("Unauthorized: You do not own this house!");
  }

  await House.findByIdAndDelete(houseId);
  res.json({
    success: true,
    message: "House deleted successfully",
  });
});
```

---

## 3. Client Conventions (React & Redux)

1. **Routing & Guards**:
   - Use React Router `createBrowserRouter` configuration.
   - Wrap authenticated routes with `<PrivateRoute>` to redirect unauthorized traffic to `/login`.
2. **State & Data Fetching**:
   - Define API queries and mutations using RTK Query (`injectEndpoints` on `baseApi`).
   - Token and user session must be managed through `authSlice.js` and persisted via `redux-persist`.
3. **Forms & Input**:
   - Use `react-hook-form` for form validation.
   - Use `react-hot-toast` for user notifications and feedback.
4. **Code Quality & Linting**:
   - All code must pass `npm run lint` with 0 warnings and 0 errors.
   - Links opening new tabs (`target="_blank"`) must always specify `rel="noreferrer"` to prevent security vulnerabilities.
