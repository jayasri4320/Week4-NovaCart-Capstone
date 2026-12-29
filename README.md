# NovaCart — Week 4 Full-Stack Capstone

A responsive e-commerce application built with React, Vite, Express, MongoDB Atlas and JWT authentication.

## Features
- Responsive storefront with search, category filters and product detail modal
- Registration/login with hashed passwords and JWT
- Persistent shopping cart (browser local storage)
- Checkout and order history
- Admin dashboard: create, edit and delete products; view orders
- REST API, validation, error handling and basic API tests
- Demo mode: storefront works with sample products even before MongoDB is connected

## Requirements
- Node.js 20+
- MongoDB local instance or MongoDB Atlas connection string

## Run locally

### 1. Backend
```bash
cd backend
copy .env.example .env
npm install
npm run seed
npm run dev
```
Set `MONGO_URI` and a long `JWT_SECRET` in `backend/.env`.
Backend runs at `http://localhost:5000`.

### 2. Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## Create an admin
Register a normal account, then in MongoDB update that user's `role` field to `admin`.
Example Mongo shell:
```js
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```
Log out and sign in again to receive an admin token.

## Deployment
- MongoDB: create a free Atlas cluster, create a database user, allow your deployment IPs, and copy the connection string.
- Backend: deploy `backend` to Render. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` and `NODE_ENV=production`. Build command `npm install`; start command `npm start`.
- Frontend: deploy `frontend` to Vercel or Netlify. Set `VITE_API_URL` to `https://YOUR-RENDER-SERVICE.onrender.com/api`.
- Add the deployed frontend origin to backend `CLIENT_URL`.
- For Vercel, the included `vercel.json` rewrites SPA routes to `index.html`.

## Project structure
```text
Week4_NovaCart_Capstone/
  backend/   Express REST API, models, routes, middleware, seed script
  frontend/  React storefront and admin experience
  README.md
```

## API overview
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Health check |
| GET | `/api/products` | Public | List/search/filter products |
| GET | `/api/products/:id` | Public | Product detail |
| POST | `/api/auth/register` | Public | Register |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | User | Current user |
| POST | `/api/orders` | User | Place order |
| GET | `/api/orders/my` | User | My orders |
| GET | `/api/orders` | Admin | All orders |
| POST/PUT/DELETE | `/api/products` | Admin | Product management |

## Testing
```bash
cd backend
npm install
npm test
```
The API tests use Node's built-in test runner and validate health and product listing when the server is running. For a full manual test, register, log in, add items to cart, checkout, then promote an account to admin and test product management.

## Submission checklist
- [ ] Add your name, registration number and course details to this README if required.
- [ ] Add your own MongoDB Atlas URI to `.env` (do not submit `.env`).
- [ ] Run backend and frontend locally.
- [ ] Test registration, login, cart, checkout and admin actions.
- [ ] Deploy backend and frontend and add live URLs here.
