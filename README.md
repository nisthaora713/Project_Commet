# Commet - Habit Tracking Application

A full-stack habit tracking application with a space-themed UI, built with the MERN stack.

## Project Structure

```
Project_Commet/
├── backend/                    # Node.js + Express + MongoDB backend
│   ├── src/
│   │   ├── controllers/        # Route handlers
│   │   ├── models/             # MongoDB schemas (User, Habit, Group, etc.)
│   │   ├── routes/             # API route definitions
│   │   ├── middleware/         # Auth & request middleware
│   │   ├── services/           # Socket.io services
│   │   ├── types/              # TypeScript type definitions
│   │   ├── utils/              # Utility functions
│   │   └── index.ts            # Server entry point
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                   # React + TypeScript + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Common/         # Shared layout components (Navbar, MainLayout, NotificationManager)
│   │   │   ├── Groups/         # Group-related components
│   │   │   ├── Habits/         # Habit management components
│   │   │   ├── Memories/       # Memory board components
│   │   │   ├── Reminders/      # Reminder UI components
│   │   │   ├── Timer/          # Pomodoro timer component
│   │   │   └── Visualizations/ # Charts & analytics
│   │   ├── pages/
│   │   │   ├── Auth/           # Login & Signup pages
│   │   │   ├── Dashboard/      # Main dashboard
│   │   │   ├── Groups/         # Group pages
│   │   │   ├── Habits/         # Habit management page
│   │   │   ├── Home/           # Landing page
│   │   │   ├── Advice/         # AI advice page
│   │   │   └── Profile/        # User profile page
│   │   ├── services/           # API & Socket.io clients
│   │   ├── context/            # React Context (Auth, Notifications)
│   │   ├── hooks/              # Custom hooks
│   │   ├── types/              # TypeScript interfaces
│   │   ├── App.tsx             # Main app component
│   │   └── main.tsx            # Entry point
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── index.html
│
├── docs/                       # Project documentation
│   └── PROJECT_DOCUMENTATION_EXTENDED.md
│
├── scripts/                    # Utility scripts
├── .gitignore                  # Git ignore patterns
├── README.md                   # This file
└── start-dev.sh               # Development startup script
```

## Features

### Core Functionality
- **JWT Authentication** - Secure user authentication and session management
- **Habit Tracking** - Create, track, and visualize daily/weekly/monthly habits
- **Advanced Analytics** - Real-time completion rates, priority breakdowns, trend analysis
- **Social Accountability** - Create habit groups (Squadrons) and invite friends
- **Gamification** - Streaks, achievements, and leaderboards for group competition
- **Memory Board** - Document your habit journey with reflections and milestones

### Additional Features
- **Smart Reminders** - Customizable notifications and time-based alerts
- **AI-Powered Advice** - Personalized recommendations based on habit patterns
- **Pomodoro Timer** - Integrated focus timer for deep work sessions
- **Real-time Updates** - Live notifications via WebSockets
- **Responsive Design** - Works seamlessly on desktop and mobile
- **Smooth Animations** - Modern UI with scroll-based effects and transitions

## Tech Stack

### Backend
- **Runtime**: Node.js v18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB + Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time**: Socket.io
- **Validation**: Express middleware

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS + PostCSS
- **UI Components**: Ant Design
- **Animations**: Framer Motion
- **Charts**: Recharts
- **HTTP Client**: Axios
- **State Management**: React Context API
- **Icons**: lucide-react
- **Real-time**: Socket.io-client

### Development Tools
- **Linting**: ESLint
- **Code Formatting**: Prettier
- **Version Control**: Git

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local instance or MongoDB Atlas cloud)
- npm or yarn package manager

### Quick Start

The easiest way to start both backend and frontend is to use the provided startup script:

```bash
./start-dev.sh
```

This will start both servers concurrently. Otherwise, follow the manual setup below:

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the `backend` directory:
```env
PORT=5001
MONGO_URI=mongodb://localhost:27017/commet
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

4. Start the development server:
```bash
npm run dev
```

The backend will run on `http://localhost:5001`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will typically run on `http://localhost:5173` (check console for exact URL)

### Environment Configuration

**Backend (.env)**:
- `PORT` - Server port (default: 5001)
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT signing
- `NODE_ENV` - Environment (development/production)

**Frontend**: Uses Vite environment variables in `.env.local` if needed

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Habits
- `GET /api/habits` - Get user's habits
- `POST /api/habits` - Create new habit
- `PUT /api/habits/:id` - Update habit
- `DELETE /api/habits/:id` - Delete habit
- `POST /api/habits/:id/complete` - Mark habit as complete

### Groups (Squadrons)
- `GET /api/groups` - Get user's groups
- `POST /api/groups` - Create new group
- `GET /api/groups/:id` - Get group details
- `PUT /api/groups/:id` - Update group
- `POST /api/groups/:id/members` - Add member to group
- `DELETE /api/groups/:id/members/:userId` - Remove member from group

### Memories
- `GET /api/memories/:groupId` - Get group memories
- `POST /api/memories` - Create memory
- `DELETE /api/memories/:id` - Delete memory

### Reminders
- `GET /api/reminders` - Get user's reminders
- `POST /api/reminders` - Create reminder
- `PUT /api/reminders/:id` - Update reminder
- `PUT /api/reminders/:id/read` - Mark reminder as read
- `DELETE /api/reminders/:id` - Delete reminder

### Notifications
- `GET /api/notifications` - Get user's notifications
- `POST /api/notifications` - Create notification
- `PUT /api/notifications/:id/read` - Mark notification as read

### Advice
- `GET /api/advice` - Get monthly advice based on habits

## Development

### Running in Development Mode

**Backend**:
```bash
cd backend
npm run dev      # Start with hot-reload (nodemon)
```

**Frontend**:
```bash
cd frontend
npm run dev      # Start Vite dev server with HMR
```

### Building for Production

**Backend**:
```bash
cd backend
npm run build    # Compile TypeScript to JavaScript
```

**Frontend**:
```bash
cd frontend
npm run build    # Build optimized production bundle
npm run preview  # Preview production build locally
```

### Code Quality

**Linting**:
```bash
npm run lint     # Check code style (frontend)
```

**TypeScript Checking**:
```bash
npx tsc --noEmit # Check type errors without compiling
```

## Project Documentation

For detailed documentation including architecture, features, and usage, see [PROJECT_DOCUMENTATION_EXTENDED.md](./docs/PROJECT_DOCUMENTATION_EXTENDED.md)

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Authors

- Sudip Bohara
- Nistha Maharjan

## Acknowledgments

- Space-themed design inspired by cosmic exploration
- Built with modern web technologies
