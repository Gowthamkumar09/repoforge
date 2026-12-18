# API Documentation — an-ai-expense-management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Service health & RepoForge AI attribution |
| GET | `/api/expenses` | List & filter expenses (`?q=`, `?category=`, `?status=`) |
| POST | `/api/expenses` | Create validated record |
| PATCH | `/api/expenses/:id` | Update status or fields |
| DELETE | `/api/expenses/:id` | Delete record by ID |
| GET | `/api/insights` | Real-time analytics & AI recommendations |
