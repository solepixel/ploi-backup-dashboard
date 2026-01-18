# Ploi Backup Dashboard

A modern dashboard for managing and monitoring Ploi server backups with visual analytics, scheduling controls, and backup management tools.

## Features

- **Dashboard Overview**: Visual statistics showing total backups, success/fail rates, and currently running backups
- **Timeline Visualization**: Chart showing backup schedules and execution timeline
- **Sortable Data Table**: Full-featured table with sorting, pagination, and search (50 items per page by default)
- **Backup Management**: Edit backup configurations including interval, retention, and paths
- **Real-time Updates**: Automatic refresh every 60 seconds

## Tech Stack

- **Frontend**: SvelteKit with TypeScript, Tailwind CSS, Flowbite Svelte
- **Backend**: Node.js/Express with TypeScript
- **UI Components**: Flowbite Svelte (DataTable, Modal, Cards, Forms)
- **Charts**: Chart.js for timeline visualizations

## Prerequisites

- Node.js 18+ and npm
- Ploi API token (from `migration-config.sh` or environment variables)

## Installation

### Backend Setup

```bash
cd ploi-backup-dashboard/backend
npm install
```

### Frontend Setup

```bash
cd ploi-backup-dashboard/frontend
npm install
```

## Configuration

The backend automatically reads configuration from `../migration-config.sh` (relative to backend directory) or from environment variables:

- `PLOI_API_TOKEN`: Your Ploi API token
- `PLOI_SERVER_ID`: Your Ploi server ID

You can also set these as environment variables if preferred.

## Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd ploi-backup-dashboard/backend
npm run dev
```

The backend will run on `http://localhost:3001`

**Terminal 2 - Frontend:**
```bash
cd ploi-backup-dashboard/frontend
npm run dev
```

The frontend will run on `http://localhost:5173`

Open your browser to `http://localhost:5173` to access the dashboard.

## Usage

1. **View Backups**: The main dashboard shows all backups in a sortable table with pagination
2. **Monitor Stats**: View success rates, fail rates, and active backup counts in the stats cards
3. **Timeline View**: See when backups ran and when they're scheduled next in the chart
4. **Edit Backups**: Click "Edit" on any backup row to modify:
   - Backup frequency (Nightly, Daily, Weekly, Monthly, or custom minutes)
   - Number of backups to keep
   - Backup path
   - Custom label

## API Endpoints

The backend provides the following endpoints:

- `GET /api/backups` - List all backups (paginated)
- `GET /api/backups/:id` - Get single backup details
- `GET /api/backups/stats` - Get aggregated statistics
- `PATCH /api/backups/:id` - Update backup configuration
- `POST /api/backups/:id/run` - Trigger backup run
- `DELETE /api/backups/:id` - Delete backup

## Project Structure

```
ploi-backup-dashboard/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration loader
│   │   ├── routes/          # Express routes
│   │   ├── services/        # Ploi API client & history service
│   │   └── server.ts        # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── lib/
│   │   │   ├── components/  # Svelte components
│   │   │   ├── stores/      # Svelte stores
│   │   │   └── api.ts       # API client
│   │   └── routes/          # SvelteKit routes
│   └── package.json
└── README.md
```

## Notes

- **Schedule Offsets**: The Ploi API currently uses interval-based scheduling. Time-of-day scheduling is noted as a future enhancement and is disabled in the edit form until API support is available.
- **Historical Data**: The history service tracks backup runs in memory. This can be extended to use SQLite or a JSON file for persistence.
- **Polling**: The dashboard refreshes data every 60 seconds automatically.

## Security

- API credentials are stored in the backend only (never exposed to frontend)
- CORS is configured for localhost only by default
- Input validation on all API endpoints

## Future Enhancements

- Authentication layer for multi-user access
- Detailed backup run history page
- Email notifications on backup failures
- Backup comparison and diff tools
- Time-of-day scheduling when API supports it
