# Voting System API

This is the backend API for a full-stack voting application, built with Django and Django REST Framework. It provides a comprehensive set of features for managing users, candidates, elections, and votes, with a secure token-based authentication system.

## Features

- **User Management**: Admin-only user creation, with profiles automatically generated.
- **Authentication**: JWT-based authentication (login, logout, refresh) using `djoser` and `rest_framework_simplejwt`.
- **Role-Based Access**: Differentiated permissions for regular users and administrators.
- **Candidate Management**: Full CRUD operations for election candidates.
- **Election Management**: Full CRUD operations for elections, with the ability to assign candidates.
- **Secure Voting**: Users can vote once per election. The system captures the user's IP address and device information for auditing purposes.
- **Election Results**: An endpoint to view real-time election results, which is only accessible to admins until the election period ends.
- **Profile Management**: Users can view and update their own profiles. Admins can manage all user profiles.
- **Custom Email Notifications**: Professional HTML templates for password reset and change confirmations.
- **Admin Interface**: A comprehensive Django Admin interface for easy data management.

## Technologies Used

- **Backend**: Django, Django REST Framework
- **Database**: SQLite3 (for development)
- **Authentication**: Djoser, Simple JWT (JSON Web Token)
- **API Documentation**: drf-spectacular
- **Environment Variables**: django-environ
- **Other Key Libraries**: django-filter, django-cors-headers, django-cleanup, django-user-agents

## Project Setup

### Prerequisites

- Python 3.10+
- pip (Python package installer)
- Git

### Installation Steps

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/AflaxCade/Fullsatck-Voting-System.git
    cd Fullsatck-Voting-App/backend
    ```

2.  **Create and activate a virtual environment:**
    ```bash
    # For Windows
    python -m venv env
    env\Scripts\activate

    # For macOS/Linux
    python3 -m venv env
    source env/bin/activate
    ```

3.  **Install dependencies:**
    ```bash
    pip install -r requirements.txt
    ```

4.  **Set up environment variables:**
    Create a `.env` file in the `backend` directory by copying the example:
    ```
    cp .env.example .env
    ```
    Open the `.env` file and fill in the required values, especially `SECRET_KEY`. A basic configuration is provided below:

    ```ini
    SECRET_KEY=your-super-secret-key
    DEBUG=True
    ALLOWED_HOSTS=127.0.0.1,localhost
    SITE_NAME=Voting App
    DOMAIN=localhost:5173
    EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
    EMAIL_HOST=smtp.gmail.com
    EMAIL_HOST_USER=your-email
    EMAIL_HOST_PASSWORD=your-password
    EMAIL_PORT=587
    EMAIL_USE_TLS=True
    ```

5.  **Run database migrations:**
    ```bash
    python manage.py migrate
    ```

6.  **Create a superuser:**
    This account will have admin privileges.
    ```bash
    python manage.py createsuperuser
    ```

7.  **Run the development server:**
    ```bash
    python manage.py runserver
    ```
    The API will be available at `http://127.0.0.1:8000/`.

## API Documentation

This project uses `drf-spectacular` to automatically generate live API documentation.

Once the development server is running, you can access the documentation at the following endpoints:

-   **Swagger UI**: [http://127.0.0.1:8000/api/schema/swagger-ui/](http://127.0.0.1:8000/api/schema/swagger-ui/)
-   **ReDoc**: [http://127.0.0.1:8000/api/schema/redoc/](http://127.0.0.1:8000/api/schema/redoc/)
-   **Schema Download**: [http://127.0.0.1:8000/api/schema/](http://127.0.0.1:8000/api/schema/)

## API Endpoints

The base URL for the API is `/api/`. All endpoints require authentication unless otherwise specified.

### Authentication (`/auth/`)

-   `POST /auth/jwt/create/`: **Login**. Obtains JWT access and refresh tokens.
    -   **Body**: `{ "username": "user", "password": "password" }`
-   `POST /auth/jwt/refresh/`: Refreshes the access token.
    -   **Body**: `{ "refresh": "refresh_token" }`
-   `POST /auth/jwt/logout/`: Blacklists the refresh token to log the user out.
    -   **Body**: `{ "refresh": "refresh_token" }`
-   `POST /auth/users/`: **Create User** (Admin only).
-   `GET /auth/users/me/`: Get current user details.
-   `POST /auth/users/reset_password/`: Request a password reset email.
-   `POST /auth/users/reset_password_confirm/`: Confirm password reset with UID and token.

### Profiles (`/api/profiles/`)

-   `GET /api/profiles/`: List all user profiles (Admin only).
-   `GET /api/profiles/{id}/`: Retrieve a specific user profile (Admin only).
-   `GET, PUT, PATCH /api/profiles/me/`: Get or update the current user's profile.

### Candidates (`/api/candidates/`)

-   `GET /api/candidates/`: List all candidates.
-   `POST /api/candidates/`: Create a new candidate (Admin only).
-   `GET /api/candidates/{id}/`: Retrieve a specific candidate.
-   `PUT, PATCH /api/candidates/{id}/`: Update a candidate (Admin only).
-   `DELETE /api/candidates/{id}/`: Delete a candidate (Admin only).

### Elections (`/api/elections/`)

-   `GET /api/elections/`: List all elections.
-   `POST /api/elections/`: Create a new election (Admin only).
-   `GET /api/elections/{id}/`: Retrieve a specific election.
-   `PUT, PATCH /api/elections/{id}/`: Update an election (Admin only).
-   `DELETE /api/elections/{id}/`: Delete an election (Admin only).
-   `GET /api/elections/{id}/results/`: View election results. (Public after the election ends, Admin-only during the election).

### Votes (`/api/votes/`)

-   `GET /api/votes/`: List votes. (Admins see all votes; users see only their own).
-   `POST /api/votes/`: Cast a new vote.
    -   **Body**: `{ "election": <election_id>, "candidate": <candidate_id> }`

## Project Structure

-   `voting/`: The core Django app containing models, views, serializers, and business logic for the voting system.
-   `voting_project/`: The main Django project folder that contains project-level settings, URL configurations, and the WSGI entry point.
-   `media/`: Contains user-uploaded files like candidate photos and profile pictures.
-   `manage.py`: The Django command-line utility.
-   `requirements.txt`: A list of all Python dependencies.
