import random
from locust import HttpUser, task, between, events
import logging

# Configure logging for better visibility during testing
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# --- Helper function for authentication ---
# You'll need to replace this with your actual login endpoint and credentials
# This assumes a simple token-based authentication where you get a token back.
def login_and_get_token(client, username, password):
    logger.info(f"Attempting to log in user: {username}")
    try:
        response = client.post(
            "/auth/jwt/create/", json={"username": username, "password": password}
        )
        response.raise_for_status()  # Raise an exception for HTTP errors (4xx or 5xx)
        token = response.json().get(
            "access"
        )  # Adjust based on your JWT or TokenAuth response
        if token:
            logger.info(f"Successfully logged in {username}")
            return token
        else:
            logger.error(
                f"Login failed for {username}: No token in response. Response: {response.text}"
            )
            return None
    except Exception as e:
        logger.error(
            f"Error during login for {username}: {e}. Response text: {getattr(e, 'response', None).text if hasattr(e, 'response') else 'N/A'}"
        )
        return None


# --- User for general authenticated actions (non-admin) ---
class AuthenticatedUser(HttpUser):
    wait_time = between(1, 3)  # Simulate 1-3 seconds of user think time
    host = "http://127.0.0.1:8000"  # REPLACE WITH YOUR STAGING API URL

    test_user_username = "testuser"  # REPLACE with your actual test non-admin user
    test_user_password = "testpassword"  # REPLACE with your actual test non-admin password

    def on_start(self):
        """Called when a new user starts."""
        self.token = login_and_get_token(
            self.client, self.test_user_username, self.test_user_password
        )
        if self.token:
            #self.client.headers = {"Authorization": f"JWT {self.token}"}
            self.client.headers.update({"Authorization": f"JWT {self.token}"})
            logger.info(
                f"AuthenticatedUser {self.test_user_username} started with token."
            )
        else:
            logger.error(
                f"AuthenticatedUser {self.test_user_username} failed to authenticate. Stopping user."
            )
            self.environment.runner.quit()  # Stop this user from making requests

    @task(5)
    def list_votes(self):
        # This hits GET /votes/ which lists votes for the authenticated user
        self.client.get("/api/votes/", name="/api/votes/ [GET]")
        logger.info("Listed votes for the authenticated user.")

    @task(3)
    def create_vote(self):
        # This hits POST /votes/ to create a new vote
        # Replace with actual election and candidate IDs from your test data
        election_id = 3
        candidate_id = random.choice([2, 3, 7, 11, 13])

        payload = {"election": election_id, "candidate": candidate_id}

        response = self.client.post(
            "/api/votes/",
            json=payload,
            name="/api/votes/ [POST]",
        )
        if response.status_code in (201, 200):
            logger.info(
                f"Successfully created vote for election {election_id} and candidate {candidate_id}."
            )
        else:
            logger.error(
                f"Failed to create vote: {response.status_code} - {response.text}"
            )
