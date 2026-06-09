# Student Management System

Full-stack web application built with **Django REST Framework** (backend) + **React + Vite** (frontend).

## Quick Start

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py makemigrations
python manage.py migrate
python manage.py seed_data
python manage.py runserver
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Credentials
| Role  | Username | Password    |
|-------|----------|-------------|
| Admin | admin    | Admin@1234  |
| Staff | staff    | Staff@1234  |

## Features
- JWT Authentication with auto-refresh
- Full Student CRUD (50 seeded records)
- Dashboard with Recharts graphs
- Search, filter, pagination
- Export to Excel & PDF
- Bulk CSV Import
- Activity Logs
- Role-based access control (Admin / Staff / Viewer)

## API Base URL
`http://127.0.0.1:8000/api/`
