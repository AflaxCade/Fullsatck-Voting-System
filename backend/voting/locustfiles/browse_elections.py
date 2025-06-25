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
        response = client.post("/auth/jwt/create/", json={"username": username, "password": password})
        response.raise_for_status() # Raise an exception for HTTP errors (4xx or 5xx)
        token = response.json().get("access") # Adjust based on your JWT or TokenAuth response
        if token:
            logger.info(f"Successfully logged in {username}")
            return token
        else:
            logger.error(f"Login failed for {username}: No token in response. Response: {response.text}")
            return None
    except Exception as e:
        logger.error(f"Error during login for {username}: {e}. Response text: {getattr(e, 'response', None).text if hasattr(e, 'response') else 'N/A'}")
        return None

# --- User for general authenticated actions (non-admin) ---
class AuthenticatedUser(HttpUser):
    wait_time = between(1, 3) # Simulate 1-3 seconds of user think time
    host = "http://127.0.0.1:8000" # REPLACE WITH YOUR STAGING API URL

    test_user_username = "testuser" # REPLACE with your actual test non-admin user
    test_user_password = "testpassword" # REPLACE with your actual test non-admin password

    def on_start(self):
        """Called when a new user starts."""
        self.token = login_and_get_token(self.client, self.test_user_username, self.test_user_password)
        if self.token:
            self.client.headers = {"Authorization": f"JWT {self.token}"}
            logger.info(f"AuthenticatedUser {self.test_user_username} started with token.")
        else:
            logger.error(f"AuthenticatedUser {self.test_user_username} failed to authenticate. Stopping user.")
            self.environment.runner.quit() # Stop this user from making requests

    @task(5) # This task will be performed 5 times more often
    def list_active_elections(self):
        # This hits GET /elections/ which only returns active elections for non-staff
        self.client.get("/api/elections/", name="/api/elections/ [GET_active]")
        logger.info("Listed active elections.")

    @task(3)
    def retrieve_active_election(self):
        # Assume some active elections exist, and we randomly pick one from a known range
        # In a real scenario, you might list elections first and pick an ID from the response.
        election_id = random.randint(1, 3) # Adjust range based on your test data
        self.client.get(f"/api/elections/{election_id}/", name="/api/elections/{id}/ [GET_active_detail]")
        logger.info(f"Retrieved details for active election {election_id}.")

    @task(1)
    def attempt_create_election(self):
        # Non-admin user attempting to create an election should result in 403
 
        data = {"title": "Forbidden Election", "description": "Attempted by non-admin"}
        response =  self.client.post("/api/elections/", json=data, name="/api/elections/ [POST_forbidden]", catch_response=True)
        # We catch the response to specifically check the status code if needed,
        logger.error(f"Attempted to create election as non-admin, expected 403. Response: {response.status_code} - {response.text}")
        # but Locust will automatically log 4xx as failures unless marked with response.success()
        # For a stress test, a 403 is an expected "success" of the security layer.


# # --- User for admin actions ---
# class AdminUser(HttpUser):
#     wait_time = between(0.5, 2) # Admins might be faster or have less think time
#     host = "http://127.0.0.1:8000" # REPLACE WITH YOUR STAGING API URL

#     test_admin_username = "admin" # REPLACE with your actual test admin user
#     test_admin_password = "adminpassword123" # REPLACE with your actual test admin password

#     # A list to store IDs of elections created by this admin user, for updates/deletes
#     created_election_ids = []

#     def on_start(self):
#         """Called when a new admin user starts."""
#         self.token = login_and_get_token(self.client, self.test_admin_username, self.test_admin_password)
#         if self.token:
#             self.client.headers = {"Authorization": f"Bearer {self.token}"}
#             logger.info(f"AdminUser {self.test_admin_username} started with token.")
#         else:
#             logger.error(f"AdminUser {self.test_admin_username} failed to authenticate. Stopping user.")
#             self.environment.runner.quit() # Stop this user from making requests

#     @task(5)
#     def list_all_elections(self):
#         # Admin hits GET /elections/ and gets all elections (active/inactive)
#         self.client.get("/elections/", name="/elections/ [GET_all]")

#     @task(3)
#     def retrieve_any_election(self):
#         # Pick an ID from a wide range as admin can access all
#         election_id = random.randint(1, 500) # Adjust range based on your test data size
#         self.client.get(f"/elections/{election_id}/", name="/elections/{id}/ [GET_any_detail]")

#     @task(2)
#     def create_election(self):
#         # Admin creates a new election
#         title = f"Test Election {self.environment.runner.stats.total_requests.get('/elections/ [POST_create]', {}).get('num_requests', 0) + 1}"
#         data = {
#             "title": title,
#             "description": f"Description for {title}",
#             "start_date": "2025-01-01T10:00:00Z", # Example dates, adjust as needed
#             "end_date": "2025-12-31T17:00:00Z",
#             "is_active": True # Example, can be false too
#         }
#         with self.client.post("/elections/", json=data, name="/elections/ [POST_create]", catch_response=True) as response:
#             if response.status_code == 200:
#                 election_id = response.json().get("id")
#                 if election_id:
#                     self.created_election_ids.append(election_id)
#                     logger.info(f"Admin created election ID: {election_id}")
#                 else:
#                     response.failure(f"Created election but no ID in response: {response.text}")
#             else:
#                 response.failure(f"Failed to create election: {response.status_code} - {response.text}")

#     @task(1)
#     def update_election(self):
#         # Admin updates an existing election, preferably one they created
#         if self.created_election_ids:
#             election_id = random.choice(self.created_election_ids)
#             data = {"description": f"Updated description {random.randint(1, 1000)}"}
#             self.client.patch(f"/elections/{election_id}/", json=data, name="/elections/{id}/ [PATCH_update]")
#         else:
#             # If no elections created yet, try updating a generic ID (less ideal but prevents error)
#             election_id = random.randint(1, 10)
#             data = {"description": f"Updated description {random.randint(1, 1000)}"}
#             self.client.patch(f"/elections/{election_id}/", json=data, name="/elections/{id}/ [PATCH_update_generic]")
#             logger.warning("AdminUser trying to update election without having created any first.")


#     @task(0.5) # Less frequent task
#     def delete_election(self):
#         # Admin deletes an election, preferably one they created
#         if self.created_election_ids:
#             election_id = self.created_election_ids.pop(0) # Pop from the start to delete unique ones
#             self.client.delete(f"/elections/{election_id}/", name="/elections/{id}/ [DELETE]")
#             logger.info(f"Admin deleted election ID: {election_id}")
#         else:
#             logger.info("AdminUser has no elections to delete yet.")



# --- Combine users in a single test file ---
# You can uncomment this line and run `locust` directly
# Or, if you use `locust -f locustfile.py`, you'll select the user types in the UI.
# class ElectionLoadTest(locust.main.Environment.HttpUser):
#     users = {AuthenticatedUser: 7, AdminUser: 3} # Example: 70% non-admin, 30% admin