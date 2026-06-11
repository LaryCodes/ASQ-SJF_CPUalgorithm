# CPU Scheduler Frontend - Next.js

Modern, responsive web application with PWA support for CPU scheduling visualization.

## Tech Stack

- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Recharts (charts)
- Axios (API client)
- next-pwa (Progressive Web App)

## Project Structure

```
frontend/
├── app/
│   ├── page.tsx              # Main page
│   ├── layout.tsx            # Root layout
│   └── globals.css          # Global styles
├── components/
│   ├── ProcessInput.tsx      # Process input form
│   ├── GanttChart.tsx       # Gantt chart visualization
│   ├── ResultsTable.tsx     # Results display
│   └── ComparisonView.tsx   # Algorithm comparison
├── types/
│   └── index.ts             # TypeScript types
├── utils/
│   └── api.ts               # API client
└── public/
    └── manifest.json         # PWA manifest
```

## Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

## Features

### 1. Process Input
- Dynamic table for adding/removing processes
- Input validation
- Pre-loaded examples
- Responsive design

### 2. Algorithm Visualization
- Interactive Gantt charts
- Color-coded process execution
- Timeline display
- Process legends

### 3. Performance Comparison
- Side-by-side metrics
- Bar chart visualization
- Improvement calculations
- Winner determination

### 4. Results Display
- Process-wise metrics
- Average calculations
- Completion times
- Waiting and turnaround times

## PWA Configuration

The app is configured as a Progressive Web App:

### Manifest (`public/manifest.json`)
- App name and description
- Icons (192x192 and 512x512)
- Standalone display mode
- Theme colors

### Installation
1. Open app in browser
2. Click "Install" or "Add to Home Screen"
3. Use as native app

### Mobile Access
```bash
# Find your IP
ipconfig  # Windows
ifconfig  # Mac/Linux

# Access from mobile
http://YOUR_IP:3000
```

## Customization

### Colors (Tailwind Config)
Edit `tailwind.config.js`:
```javascript
colors: {
  primary: '#3b82f6',
  secondary: '#10b981',
  accent: '#f59e0b',
}
```

### API URL
Edit `.env.local`:
```
NEXT_PUBLIC_API_URL=http://your-backend-url
```

## Components

### ProcessInput
Props:
- `onProcessesSubmit`: Callback with process array
- `isLoading`: Loading state

### GanttChart
Props:
- `segments`: Array of GanttChartSegment
- `title`: Chart title

### ResultsTable
Props:
- `processes`: Process results
- `algorithmName`: Algorithm name
- `averageWaitingTime`: AWT value
- `averageTurnaroundTime`: ATT value
- `totalTurnaroundTime`: Total TAT
- `timeQuantum`: Optional TQ value

### ComparisonView
Props:
- `comparison`: ComparisonResult object

## API Integration

All API calls are in `utils/api.ts`:

```typescript
import { schedulerAPI } from '@/utils/api';

// Compare algorithms
const result = await schedulerAPI.compareAlgorithms(processes);
```

## Building for Production

```bash
# Build
npm run build

# The output will be in .next/
# Deploy to Vercel, Netlify, or any Node.js host
```

## Troubleshooting

### Backend Connection Issues
1. Ensure backend is running on port 8080
2. Check CORS configuration
3. Verify `.env.local` settings

### PWA Not Working
1. PWA is disabled in development mode
2. Build for production to test PWA
3. Requires HTTPS in production (except localhost)

## Browser Support

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support (PWA limited)
- Mobile browsers: Full support
