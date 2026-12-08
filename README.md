# SwiftParcel — Courier Booking & Tracking System (Set A)

**ITUE301: Advanced Web Development Frameworks — Open-Book Practical Examination**

SwiftParcel is a full-stack courier booking and parcel tracking platform built with **React (Vite)**, **Express.js**, and **MongoDB (Mongoose)**. Customers can book parcels with live charge estimation and track or cancel shipments, while delivery agents can update parcel statuses and manage hub availability.

---

## Tech Stack

- **Frontend:** React 19, Vite, React Router DOM (`react-router-dom`)
- **Backend:** Node.js, Express.js, Mongoose, `jsonwebtoken`, `bcrypt`, `node-cache`, `cors`, `dotenv`, Node.js `events`
- **Database:** MongoDB

---

## Folder Structure

```text
AWDF/
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── utils/cache.js
│   ├── seed.js
│   └── server.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── components/
        │   ├── NavBar.jsx
        │   ├── ParcelCard.jsx
        │   └── ProtectedRoute.jsx
        ├── context/AuthContext.jsx
        ├── pages/
        │   ├── AgentPanel.jsx
        │   ├── BookParcelPage.jsx
        │   ├── LoginPage.jsx
        │   └── MyParcelsPage.jsx
        ├── App.jsx
        ├── index.css
        └── main.jsx
```

---

## MongoDB Setup Steps

1. Ensure MongoDB Community Server is installed and running locally on `mongodb://127.0.0.1:27017` (or use a MongoDB Atlas connection string).
2. Create `backend/.env` from `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_super_secret_jwt_key_here
   ```
3. Run the seed script to create 4 sample hubs (including 1 non-operational hub), a sample customer, and a delivery agent account:
   ```bash
   cd backend
   node seed.js
   ```
   **Seeded Accounts:**
   - Customer: `customer@swiftparcel.in` / `cust123`
   - Agent: `agent@swiftparcel.in` / `agent123`

---

## Run Instructions

### 1. Start the Backend
```bash
cd backend
npm install
npm start
# Or: node server.js
```
The Express API runs at `http://localhost:5000/api/v1`.

### 2. Start the Frontend
Create `frontend/.env` from `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api/v1
```
Then run:
```bash
cd frontend
npm install
npm run dev
```
The React app runs at `http://localhost:5173`.

---

## Task 2: Lazy Loading Bundle-Size Measurement

Measured with `npm run build` (`vite build`) before and after wrapping `AgentPanel` with `React.lazy()` + `<Suspense>`:

| Build Configuration | Main JS Bundle (`index-*.js`) | Lazy Chunk (`AgentPanel-*.js`) |
|---|---|---|
| Before Lazy Loading (eager import) | 274.28 kB (gzip: 86.14 kB) | — (bundled into main) |
| After Lazy Loading (`React.lazy`) | 272.64 kB (gzip: 86.15 kB) | 3.57 kB (gzip: 1.37 kB) |

---

## Task 3: Richardson Maturity Model Level

This API reaches **Level 2** of the Richardson Maturity Model. It models domain resources with distinct URI endpoints (`/api/v1/hubs`, `/api/v1/parcels/my`, `/api/v1/parcels/:id/cancel`) and uses appropriate HTTP verbs (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), without implementing HATEOAS hypermedia links (Level 3).

---

## Task 5(b): In-Memory Cache Response-Time Evidence (`GET /api/v1/hubs`)

| Request # | Cache MISS (ms) | Cache HIT (ms) |
|---|---|---|
| 1 | 15.15 | 11.88 |
| 2 | 11.49 | 10.66 |
| 3 | 13.00 | 11.21 |
| **Average** | **13.21 ms** | **11.25 ms** |

**Interpretation:** Cache HIT responses are faster and avoid round-trip MongoDB queries because `node-cache` serves the serialized hub list directly from server memory (and the difference becomes even larger under remote Atlas latency or high concurrent load).

---

## Task 5(d): Scaling Analysis (3 Instances Behind a Load Balancer)

With 3 backend instances behind a load balancer, an in-process `node-cache` becomes inconsistent across instances (invalidating `'hubs:all'` on one instance via `PATCH /hubs/:id` leaves stale data in the other two instances' memory), and an in-process `EventEmitter` only triggers listeners on the single instance that handled the request (so events are lost if that process restarts or scales down). To preserve stateless service design, replace `node-cache` with a shared external cache such as **Redis** so all instances read and invalidate the same cache state, and replace `EventEmitter` with a durable message broker / queue such as **RabbitMQ**, **BullMQ (Redis)**, or **Google Cloud Pub/Sub** so background notification workers process events reliably outside any individual API instance.
