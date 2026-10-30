# House Hunter - Authentication & Authorization Protocol

This document details the authentication architecture, token lifecycle, role-based access control (RBAC), and client-side authorization state persistence in **House Hunter**.

---

## 1. Authentication Topology

House Hunter implements stateless token-based authentication using **JSON Web Tokens (JWT)** and **bcrypt** password hashing.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Client as React SPA (Redux Persist)
    participant Server as Express Server
    participant DB as MongoDB

    User->>Client: Enters email & password
    Client->>Server: POST /api/user/login
    Server->>DB: Query User by email
    DB-->>Server: User record + hashed password
    Server->>Server: bcrypt.compare(plainPassword, hash)
    Server->>Server: Sign JWT with subject payload (id, email, role, user)
    Server-->>Client: 200 OK { token: "...", success: true }
    Client->>Client: Redux persist store saves token & decoded user
    Note over Client: All future requests include Authorization: Bearer <token>
```

---

## 2. JWT Payload Structure & Signature

Tokens are signed using HMAC-SHA256 with the secret configured via `process.env.JWT_SECRET`:

```javascript
const tokenData = {
  id: user._id,
  user: user.name,
  email: user.email,
  role: user.role, // 'owner' | 'renter'
};

const token = jwt.sign(tokenData, process.env.JWT_SECRET, {
  expiresIn: "1d",
});
```

---

## 3. Server-Side Authentication Middleware (`authMiddleware.js`)

The `authMiddleware` intercepts incoming requests, strips any optional `Bearer ` scheme prefix, decodes the token, and verifies database existence:

```javascript
const authMiddleware = asyncHandler(async (req, res, next) => {
  let token = req.headers.authorization;
  if (!token) {
    res.status(401);
    throw new Error("You are not authorized! No token provided.");
  }

  if (token.startsWith("Bearer ")) {
    token = token.slice(7).trim();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded?.id || decoded?._id;

    const user = await User.findById(userId).select("-password");
    if (!user) {
      res.status(401);
      throw new Error("User associated with this token no longer exists!");
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401);
    throw new Error("Not authorized: " + (error.message || "Invalid or expired token!"));
  }
});
```

---

## 4. Client-Side Authentication Architecture

### 4.1 State Persistence with Redux
Authentication state is managed via Redux Toolkit (`authSlice.js`) and persisted to browser `localStorage` using `redux-persist`:

```javascript
// client/src/redux/store.js
const persistConfig = {
  key: "auth",
  storage,
};

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    auth: persistReducer(persistConfig, authReducer),
  },
  // ...
});
```

### 4.2 Automated Authorization Header Propagation
In `client/src/redux/api/baseApi.js`, RTK Query injects the Bearer token into outgoing requests automatically:

```javascript
export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: `${serverUrl}/api`,
    prepareHeaders: (headers, { getState }) => {
      const token = getState()?.auth?.token;
      if (token) {
        headers.set("authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ["Users", "Houses"],
  endpoints: () => ({}),
});
```

### 4.3 Route Guard (`PrivateRoutes.jsx`)
Ensures that protected views (such as the Dashboard and Booking management) redirect unauthenticated users to `/login`:

```jsx
const PrivateRoute = ({ children }) => {
  const token = useSelector(useCurrentToken);
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};
```
