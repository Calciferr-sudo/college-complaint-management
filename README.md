# College Complaint Management System

A beginner-friendly MERN project built with React + TypeScript + Vite, Bootstrap/CSS, Node.js + Express, and MongoDB.

## Features
- Submit complaints with title, description, category, and location
- View complaints in a dashboard
- Update complaint details and status (Pending, In Progress, Resolved)
- Delete complaints with confirmation
- Search by title, description, or location
- Filter by status and category
- Dashboard counts and loading/error/empty states
- Responsive layout

## Requirements
- Node.js 18+
- MongoDB local installation OR MongoDB Atlas connection string

## 1. Configure MongoDB
Create `backend/.env` by copying `backend/.env.example`.

For MongoDB Atlas, set:
```env
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@YOUR-CLUSTER.mongodb.net/college_complaints?retryWrites=true&w=majority
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

For local MongoDB:
```env
MONGO_URI=mongodb://127.0.0.1:27017/college_complaints
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

## 2. Start the backend
Open a terminal in the `backend` folder:
```bash
npm install
npm run dev
```
The API runs at `http://localhost:5000`. Test it at `http://localhost:5000/api/health`.

## 3. Start the frontend
Open a second terminal in the `frontend` folder:
```bash
npm install
npm run dev
```
Open the URL shown by Vite, usually `http://localhost:5173`.

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/complaints` | List complaints; supports `?search=`, `?status=`, `?category=` |
| GET | `/api/complaints/:id` | Get one complaint |
| POST | `/api/complaints` | Create complaint |
| PUT | `/api/complaints/:id` | Update complaint |
| DELETE | `/api/complaints/:id` | Delete complaint |

## Suggested demonstration
1. Add a complaint titled "Projector not working" in the Classroom category.
2. Add another complaint titled "Wi-Fi connection issue" in the Internet category.
3. Change one complaint from Pending to In Progress.
4. Mark it Resolved.
5. Search for "Wi-Fi", filter by category, edit a complaint, and delete a test complaint.
6. Refresh the page to demonstrate MongoDB persistence.

## Project structure
```text
college-complaint-management/
├── backend/
│   ├── models/Complaint.js
│   ├── routes/complaintRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/ComplaintForm.tsx
    │   ├── services/api.ts
    │   ├── types/complaint.ts
    │   ├── App.tsx
    │   ├── main.tsx
    │   └── styles.css
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    └── vite.config.ts
```

## Viva quick notes
- **MERN** means MongoDB, Express, React, and Node.js.
- **React** builds the user interface using components and state.
- **Express** defines REST API routes and handles HTTP requests.
- **MongoDB** stores complaint documents in a collection.
- **Mongoose** defines the complaint schema and communicates with MongoDB.
- **CRUD** means Create (POST), Read (GET), Update (PUT), and Delete (DELETE).
- **REST API** allows the frontend and backend to exchange data using HTTP.
- **CORS** allows the Vite frontend origin to call the Express backend.
- Complaint status is stored in MongoDB, so it remains after refreshing the browser.

## Important
This is a classroom/demo application without login or role-based access, matching the simplified scope in the supplied project guide. Do not publish it with real private student complaints without adding authentication, authorization, and appropriate privacy controls.
