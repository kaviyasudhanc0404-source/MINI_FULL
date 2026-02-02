# CARE AI - Medical AI Platform

## Project Overview

CARE AI is an advanced medical AI platform designed to provide comprehensive healthcare solutions for both medical professionals and patients. The platform offers AI-powered diagnostic tools, appointment management, patient monitoring, and healthcare analytics.

## Features

- **AI-Powered Diagnostics**: Advanced symptom checking and skin condition prediction
- **Appointment Management**: Comprehensive scheduling system for doctors and patients
- **Patient Dashboard**: Health logging and medical history tracking
- **Doctor Portal**: Patient management and consultation tools
- **Admin Panel**: System administration and analytics
- **Review System**: Patient feedback and rating system

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <YOUR_REPOSITORY_URL>
cd CARE_AI
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## Technology Stack

This project is built with modern web technologies:

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Components**: shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **Routing**: React Router DOM
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts for data visualization
- **Icons**: Lucide React

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── admin/          # Admin-specific components
│   ├── doctor/         # Doctor-specific components
│   ├── patient/        # Patient-specific components
│   └── ui/             # Base UI components
├── contexts/           # React Context providers
├── hooks/              # Custom React hooks
├── lib/                # Utility functions
├── pages/              # Page components
│   ├── admin/          # Admin pages
│   ├── auth/           # Authentication pages
│   ├── doctor/         # Doctor pages
│   └── patient/        # Patient pages
└── assets/             # Static assets
```

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Code Style

This project uses ESLint for code linting and follows React best practices. Make sure to run `npm run lint` before committing changes.

## Deployment

The application can be deployed to any static hosting service:

1. Build the project: `npm run build`
2. Deploy the `dist` folder to your hosting service

Popular deployment options:
- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is licensed under the MIT License.
