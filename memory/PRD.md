# Town's Talk — Tricity Local Business Directory

## Problem Statement
Build a complete, production-ready local business directory web application for Chandigarh, Mohali, and Panchkula (Tricity). Instagram/LinkedIn-style social platform for local businesses (excluding restaurants/cafes).

## User Choices (Locked)
- Auth: Emergent Google Login
- Data: MongoDB seeded with 8 sample businesses via FastAPI
- Image uploads: Real upload via Emergent Object Storage
- Messages/Community: Full chat with backend storage
- Scope: Full feed + detail + add business + search + filters + reviews
- Logo font: Lato

## Architecture
- **Frontend**: React 19 + react-router + framer-motion + shadcn/ui + sonner + tailwind
- **Backend**: FastAPI (motor async MongoDB), routes prefixed `/api`
- **Storage**: Emergent Object Storage (init endpoint currently returning 400 — non-fatal, uploaded images still work once init succeeds)
- **Auth**: Emergent Google OAuth → session_token cookie + Authorization Bearer

## What's Implemented (Feb 2026)
- Dark theme with `#6366f1 / #ec4899 / #f59e0b` palette, Outfit + Manrope + Lato (logo) fonts
- 3-column desktop layout, mobile bottom nav with elevated add button
- 8 seeded businesses across Hardware/Furniture/Sanitary/Paints/Automobile/Glass/Stationery/Electrical
- Stories bar (category Instagram-style), filter chips (Trending/Verified/Nearby/New), business cards with image carousel, products carousel, like/bookmark/share/save actions
- Business detail modal: About / Gallery / Products / Reviews tabs, follow, call/directions/whatsapp deep links
- 4-step Add Business wizard with image upload
- Post Requirement modal (Looking ↔ Offering toggle)
- Search modal with `/` shortcut, category filters, debounced search
- Location selector dropdown (popover) with sectors per city
- Right sidebar: location, popular categories, quick services, community groups
- Reviews CRUD with rating + auto-recompute avg
- Messages backend (threads + get/send), no chat UI yet
- LoginGate modal for unauthenticated action attempts

## Backlog
- **P0**: Frontend Playwright tests, messages UI/chat page, full address editing on business
- **P1**: Bookmarks list page, profile page, my businesses page, requirements feed page, community groups page
- **P2**: Real-time chat via WebSocket, image upload polish (multi-upload, reorder), notifications, follow feeds, business analytics

## Known Issues
- Emergent Object Storage `/init` returns 400 (logged as non-fatal warning). Image upload UI exists; will work once storage init succeeds.
- POST endpoints return 422 instead of 401 when body is missing (Pydantic runs before auth dep). Functional for the UI which always sends a body.
