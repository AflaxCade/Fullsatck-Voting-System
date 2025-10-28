# Voting System Frontend

This is the frontend for the full-stack voting application, built with React and Vite. It provides a modern, responsive, and feature-rich user interface for both administrators and voters to interact with the voting system API.

## Features

- **Role-Based Dashboards**: Separate, tailored dashboard experiences for administrators and voters.
- **Authentication**: Secure JWT-based user login and registration workflows with token refresh logic.
- **Admin Dashboard**:
  - **Statistics**: A comprehensive overview of system activity, including total votes, candidates, and users.
  - **User Management**: Full CRUD (Create, Read, Update, Delete) operations for all users.
  - **Candidate Management**: Full CRUD operations for election candidates, including photo uploads.
  - **Election Management**: Full CRUD operations for elections, with candidate assignment and scheduling.
  - **Vote Monitoring**: A real-time log of all votes cast across the system.
  - **Data Export**: Export election results and vote logs in various formats (CSV, JSON, Excel).
- **Voter Dashboard**:
  - **Election Access**: View and participate in currently active elections.
  - **Secure Voting**: A clear and simple interface for casting a vote for a chosen candidate.
  - **Results Viewing**: Access to view final election results once an election period has concluded.
- **Profile Management**: Users can view and update their own profile information, including their profile picture.
- **Modern UI/UX**:
  - Built with **Shadcn UI** and **Tailwind CSS** for a professional and consistent design.
  - Includes a **dark mode** theme.
  - Fully responsive design, accessible on desktop and mobile devices.
  - Interactive charts for visualizing election results.
  - Toast notifications for user feedback.

## Technologies Used

- **Framework**: React, Vite
- **UI Components**: Shadcn UI, Radix UI
- **Styling**: Tailwind CSS
- **Routing**: React Router
- **HTTP Client**: Axios
- **State Management**: React Context API
- **Charts**: Recharts
- **Icons**: Lucide React
- **Linting**: ESLint

## Project Setup

### Prerequisites

- Node.js (v18 or higher recommended)
- npm (or a compatible package manager like Yarn or pnpm)
- Git

### Installation Steps

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/AflaxCade/Fullsatck-Voting-System.git
    cd Fullsatck-Voting-App/frontend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env` file in the `frontend` directory by copying the example:
    ```bash
    cp .env.example .env
    ```
    Open the `.env` file and ensure the `VITE_API_BASE_URL` points to your running backend server. The default is configured for local development.

    ```env
    VITE_API_BASE_URL=http://127.0.0.1:8000
    ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:5173` by default.

## Available Scripts

-   `npm run dev`: Starts the development server with Hot Module Replacement (HMR).
-   `npm run build`: Compiles and bundles the application for production.
-   `npm run lint`: Lints the codebase using ESLint to check for errors and style issues.
-   `npm run preview`: Serves the production build locally to preview before deployment.

## Project Structure

The `src` directory contains the core of the application, organized as follows:

-   `assets/`: Static assets like images and SVGs.
-   `components/`: Reusable UI components, including a `ui` sub-directory for Shadcn components.
-   `context/`: React Context providers, such as `AuthContext` for managing authentication state.
-   `hooks/`: Custom React hooks for shared logic (e.g., `useApi`, `useDebounce`).
-   `lib/`: Utility functions, like the `cn` utility for merging Tailwind classes.
-   `pages/`: Top-level page components that correspond to specific routes.
-   `utils/`: Higher-level utilities and route protectors like `PrivateRoute` and `PublicRoute`.
-   `main.jsx`: The main entry point for the React application.
-   `App.jsx`: The root component where routing is defined.