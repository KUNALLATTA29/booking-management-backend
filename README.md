# Instagram Stories Feature

A mobile-first web application that provides an interactive Instagram-style story viewing experience.

## Project Structure

```
├── src/
│   ├── components/     # UI components (StoryList, StoryViewer, etc.)
│   ├── services/       # Business logic services (StoryDataLoader, StoryTimer)
│   ├── types/          # TypeScript type definitions
│   ├── styles/         # CSS stylesheets
│   ├── utils/          # Utility functions
│   └── main.ts         # Application entry point
├── data/               # Story data (JSON files)
├── tests/
│   ├── unit/           # Unit tests
│   └── properties/     # Property-based tests
└── index.html          # HTML template
```

## Technology Stack

- **TypeScript**: Type-safe JavaScript with ES2020 target
- **Vite**: Fast development server and build tool
- **Vitest**: Unit testing framework
- **fast-check**: Property-based testing library
- **Pure CSS**: No CSS frameworks, mobile-first design

## Getting Started

### Install Dependencies

```bash
npm install
```

### Development Server

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

### Run Tests

```bash
npm test
```

### Watch Mode for Tests

```bash
npm run test:watch
```

## Requirements

- Node.js 18+ recommended
- Modern mobile browser (Chrome, Safari, Firefox)
- ES6+ support

## Features

- Horizontally scrollable story preview list
- Full-screen story viewer with tap navigation
- Automatic story progression (5 seconds per story)
- Progress indicators for story sequence
- Loading and error states
- Mobile-optimized with touch event handling
- Smooth transitions between stories

## Development Notes

- Mobile-first responsive design
- No external libraries for core functionality (navigation, timers, touch handling)
- Property-based tests run 100+ iterations per property
- All tests must pass before task completion
