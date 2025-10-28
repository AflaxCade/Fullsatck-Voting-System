# Full-Stack Voting Application

A complete, modern, and secure voting application built with a React frontend and a Django REST Framework backend. This platform provides a comprehensive suite of tools for administrators to manage elections, candidates, and users, alongside a seamless and intuitive voting experience for users.

## Core Features

- **Role-Based Access Control**: Distinct interfaces and permissions for Administrators and Voters.
- **Complete Admin Dashboard**: Manage users, candidates, elections, and votes with full CRUD functionality.
- **Voter-Specific Interface**: Allows voters to view available elections, cast their votes securely, and see results post-election.
- **Secure Authentication**: JWT-based authentication with refresh token rotation and secure password reset flows.
- **Dynamic UI**: A responsive and modern interface built with **React** and **Shadcn UI**, featuring a dark mode, interactive charts, and real-time data updates.
- **Robust Backend**: A powerful API built with **Django** and **Django REST Framework** to handle all business logic and data management.
- **Automated API Documentation**: Live, interactive API documentation generated with `drf-spectacular`.

## Tech Stack

| Area      | Technology                                                                   |
| :-------- | :--------------------------------------------------------------------------- |
| **Backend**   | Django, Django REST Framework, Python, SQLite3, Djoser (JWT)                 |
| **Frontend**  | React, Vite, Tailwind CSS, Shadcn UI, Radix UI, Recharts, Axios, React Router |
| **DevOps**    | Git, Virtual Environments (Python), npm (Node.js)                            |

## Project Structure

The repository is organized into two main directories:

-   `./backend/`: Contains the Django REST Framework API.
-   `./frontend/`: Contains the React single-page application.

Each directory has its own detailed `README.md` with more specific information.

## Full-Stack Installation and Setup

To get the entire application running locally, you will need to set up and run both the backend and frontend servers.

### Prerequisites

-   Python 3.10+
-   Node.js v18+
-   Git

**Clone the repository:**
    ```bash
    git clone https://github.com/AflaxCade/Fullsatck-Voting-System.git
    ```

### 1. Backend Setup

First, set up and run the Django API server.

```bash
# 1. Navigate to the backend directory
cd backend

# 2. Create and activate a virtual environment
# On Windows:
python -m venv env
env\Scripts\activate

# On macOS/Linux:
source env/bin/activate

# 3. Install Python dependencies
pip install -r requirements.txt

# 4. Set up environment variables
cp .env.example .env
# (You may need to fill in SECRET_KEY and email settings in the new .env file)

# 5. Run database migrations
python manage.py migrate

# 6. Create an admin superuser
python manage.py createsuperuser

# 7. Run the backend server
python manage.py runserver
```

The backend API will now be running at `http://127.0.0.1:8000`.

### 2. Frontend Setup

Next, in a **new terminal window**, set up and run the React development server.

```bash
# 1. Navigate to the frontend directory from the root
cd frontend

# 2. Install Node.js dependencies
npm install

# 3. Set up environment variables
# This ensures the frontend knows where to send API requests.
cp .env.example .env

# 4. Run the frontend development server
npm run dev
```

The frontend application will now be running at `http://localhost:5173`.

## Running the Application

Once both setup processes are complete, you can access the application by navigating to `http://localhost:5173` in your web browser. Ensure both the backend and frontend servers are running in their respective terminals to use the application.


## Demo Credentials for Frontend Interaction

  - Username: `admin`
  - Password: `pass12345`
  - Username: `user`
  - Password: `pass12345`

> **Note:** These credentials are for interacting with the frontend demo. For backend administration, you must create your own superuser using the Django command:
>
> ```bash
> python manage.py createsuperuser
> ```
[Visual Gallery]

## Application Screenshots

Below are screenshots of key pages and features:

| Image | Description |
|-------|-------------|
| ![dashboard.png](dashboard.png) | Admin Dashboard |
| ![candidates for admin.png](candidates%20for%20admin.png) | Candidates (Admin view) |
| ![candidates for users .png](candidates%20for%20users%20.png) | Candidates (User view) |
| ![elections for admin.png](elections%20for%20admin.png) | Elections (Admin view) |
| ![elections for user.png](elections%20for%20user.png) | Elections (User view) |
| ![votes for admin.png](votes%20for%20admin.png) | Votes (Admin view) |
| ![results.png](results.png) | Election Results |
| ![profile.png](profile.png) | User Profile |
| ![landing page.png](landing%20page.png) | Landing Page |
| ![login.png](login.png) | Login Page |
