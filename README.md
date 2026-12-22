# EIEV.TV home page
Next.js (frontend) + Laravel API (backend), deployed on Vercel, Neon Postgres for subscribers.
Page content is served from `backend/resources/data/eiev.json`; the frontend keeps a copy as fallback.
Video thumbnails, news photos and the live stream are placeholders.

Run frontend: `cd frontend && npm install && npm run dev`
Run backend: `cd backend && composer install && php artisan serve`
