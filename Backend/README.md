Gym Tracker Backend (Express + MongoDB)

Requirements
- Node.js 18+
- MongoDB Atlas (or local MongoDB)

Setup
1) Install
```bash
npm install
```
2) Create `.env`
```bash
PORT=5000
CLIENT_URL=http://localhost:5173,http://localhost:8080
MONGO_URI=mongodb+srv://armaanshaikhh786_db_user:xABXc5VK54K42GAu@cluster3.1fwykzn.mongodb.net/gymapp?retryWrites=true&w=majority
JWT_SECRET=my_gym_tracker_jwt_secret_key_2023_armaanshaikh_786
CLOUDINARY_CLOUD_NAME=ddkzznlky
CLOUDINARY_API_KEY=974562111476772
CLOUDINARY_API_SECRET=4qzJ2xqTaE1TS4a_YkiuCMPI_Pg
NODE_ENV=development
```
3) Run in dev
```bash
npm run dev
```
Health check: `GET /api/health` → `{ status: "ok" }`

API
Base URL: `/api`

- Auth
  - POST `/auth/register` → { token, refresh, user }
  - POST `/auth/login` → { token, refresh, user }
  - GET `/auth/profile` (Bearer)
  - POST `/auth/refresh` → { token }
- Workouts
  - GET/POST `/workouts`
  - GET/PUT/DELETE `/workouts/:id`
- Exercises
  - GET/POST `/exercises`
  - PUT/DELETE `/exercises/:id`
- Nutrition
  - GET/POST `/nutrition`
  - PUT/DELETE `/nutrition/:id`
- Progress
  - GET/POST `/progress`
  - PUT/DELETE `/progress/:id`
  - POST `/progress/:id/photos` (multipart `photos`)
- Social
  - POST/DELETE `/social/friends/:id`
  - GET/POST `/social/posts`
  - POST `/social/posts/:id/like`
  - POST `/social/posts/:id/unlike`
  - POST `/social/posts/:id/comments`
  - DELETE `/social/posts/:postId/comments/:commentId`
- Upload
  - POST `/upload/avatar` (multipart `avatar`)

Security
- JWT access (15m) + refresh (7d)
- Helmet, CORS (allow-list), rate limiting, XSS clean, Mongo sanitize
- Password hashing with bcrypt (10 rounds)

Production
- Set `NODE_ENV=production`
- Serve behind a reverse proxy (Nginx) with HTTPS
- Configure environment variables on server
- Start: `npm start`


