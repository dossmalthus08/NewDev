# Payroll Application (React + .NET Core + SQL Server)

This repository contains a starter payroll application with:

- **Frontend**: React + TypeScript + Vite
- **Backend**: ASP.NET Core Web API + Entity Framework Core
- **Database**: SQL Server

The application includes all requested modules:

- User Creation
- User Type
- Roles
- User Roles
- Menus
- Role Menu Access
- Salary Components
- Pay Schedule
- Organzation Units Type
- Organzation Units
- Tax Components
- Tax slab
- Other Slab
- Report Builder
- Interrface Mapping
- Shift Master
- LeaveType
- Employee
- Employee Organization
- Bank Info
- Salary Structure Details
- Lop Summary
- Loan
- Reimbursesment
- Interrface Data Download
- ReportingRelationship
- EmployeeShift
- Attendance
- Leave Balance
- Leave Request
- Processed Value
- Report Builder Output

## Structure

```text
/backend
  /src/Payroll.Application.Api
/frontend
```

## Prerequisites

- Node.js 22+
- .NET 8 SDK
- SQL Server (local, Docker, or remote)

## Backend setup

1. Set SQL Server connection string in `backend/src/Payroll.Application.Api/appsettings.json`.
2. Start API:

```bash
cd backend/src/Payroll.Application.Api
dotnet restore
dotnet run
```

Default API URL from launch settings:

- `http://localhost:5058`
- `https://localhost:7199`

The backend uses `Database.EnsureCreated()` and seeds all modules automatically on first run.

## Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Default frontend URL:

- `http://localhost:5173`

Set API endpoint using environment variable:

```bash
VITE_API_BASE_URL=http://localhost:5058
```

You can place this in a local `.env` file (see `.env.example`).

## Current functionality

- Module listing for all payroll modules.
- CRUD operations for module records:
  - Create record
  - Edit record
  - Delete record
  - View records by module
- JSON payload storage for flexible module-specific data.

## Next recommended enhancements

- Replace generic JSON payload with typed tables per module (Employee, Leave Request, Attendance, etc.).
- Add authentication/authorization (Users, Roles, Role Menu Access).
- Add payroll processing workflows (Processed Value, LOP, Salary Structure calculations).
- Add reporting and export pipelines (Report Builder Output, Interface Data Download).
# NewDev
