# Mini Event Finder - Frontend

Frontend application for the Mini Event Finder built with React, TypeScript, and Vite.

## Features

- ✅ Built with React 18 and TypeScript
- ✅ Fast development with Vite
- ✅ Routing with React Router v6
- ✅ Event listing with search and filter
- ✅ Event detail view
- ✅ Create new events form
- ✅ Loading states and error handling
- ✅ Responsive design
- ✅ Clean and modern UI

## Tech Stack

- **React** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **CSS3** - Styling

## Project Structure

```
frontend/
├── public/              # Static assets
├── src/
│   ├── components/      # Reusable components
│   │   ├── EventCard.tsx
│   │   ├── Header.tsx
│   │   ├── LoadingSpinner.tsx
│   │   ├── ErrorMessage.tsx
│   │   └── SearchBar.tsx
│   ├── pages/           # Page components
│   │   ├── EventList.tsx
│   │   ├── EventDetail.tsx
│   │   ├── CreateEvent.tsx
│   │   └── NotFound.tsx
│   ├── services/        # API services
│   │   └── eventService.ts
│   ├── types/           # TypeScript types
│   │   └── event.types.ts
│   ├── utils/           # Utility functions
│   │   └── eventUtils.ts
│   ├── styles/          # CSS files
│   ├── App.tsx          # Main app component
│   └── main.tsx         # Entry point
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (copy from `.env.example`):
```bash
copy .env.example .env
```

4. Update the `.env` file if needed:
```
VITE_API_URL=http://localhost:5000/api
```

### Development

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Production

Build the app for production:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

### Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Features Overview

### Event List
- View all events in a responsive grid
- Search events by title or description
- Filter events by location
- See event status (Available, Full, Past Event)

### Event Detail
- View complete event information
- See available spots
- Event metadata (created, updated dates)

### Create Event
- Form with validation
- All required fields
- Date picker with future date validation
- Real-time error feedback

### Search & Filter
- Text search across title and description
- Location filter
- Clear filters option

## API Integration

The frontend communicates with the backend API using Axios. All API calls are centralized in the `services` directory.

### Endpoints Used

- `GET /api/events` - Fetch all events
- `GET /api/events/:id` - Fetch event details
- `POST /api/events` - Create new event

## Responsive Design

The application is fully responsive and works on:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (< 768px)

## Error Handling

- Network error handling
- Form validation errors
- 404 page for invalid routes
- User-friendly error messages
- Retry functionality

## State Management

State is managed using React hooks:
- `useState` for local state
- `useEffect` for side effects
- `useNavigate` for programmatic navigation
- `useParams` for route parameters

## Styling

CSS is organized by component with:
- CSS custom properties (variables) for theming
- Responsive breakpoints
- Smooth transitions and animations
- Modern, clean design

## Deployment

### Vercel (Recommended)

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

### Other Platforms

The app can be deployed to:
- Netlify
- Railway
- Render
- Any static hosting service

Just build the app and deploy the `dist` folder.

## Environment Variables

- `VITE_API_URL` - Backend API URL (default: http://localhost:5000/api)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

ISC
