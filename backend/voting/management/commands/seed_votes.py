# python manage.py seed_votes --election_ids 1 2 --candidate_ids 1 3 5 7 --num_votes_per_election 10
from django.core.management.base import BaseCommand, CommandError
from django.db import IntegrityError
from django.contrib.auth import get_user_model
from voting.models import Election, Candidate, Vote
import random

# Get the custom User model
User = get_user_model()

class Command(BaseCommand):
    help = 'Seeds the Vote model with fake data for specified elections and candidates.'

    def add_arguments(self, parser):
        # Argument for election IDs
        parser.add_argument(
            '--election_ids',
            nargs='+',  # Allows multiple integer arguments
            type=int,
            required=True,
            help='List of Election IDs for which to create votes (e.g., --election_ids 1 2 3)'
        )

        # Argument for candidate IDs
        parser.add_argument(
            '--candidate_ids',
            nargs='+',  # Allows multiple integer arguments
            type=int,
            required=True,
            help='List of Candidate IDs that can be voted for (e.g., --candidate_ids 10 11 12)'
        )

        # Optional argument for number of votes per election
        parser.add_argument(
            '--num_votes_per_election',
            type=int,
            default=5, # Default to 5 votes per election
            help='Number of votes to attempt to create for each specified election (default: 5)'
        )

    def handle(self, *args, **kwargs):
        election_ids = kwargs['election_ids']
        candidate_ids = kwargs['candidate_ids']
        num_votes_per_election = kwargs['num_votes_per_election']
        
        self.stdout.write(self.style.NOTICE("Starting vote seeding process..."))

        # 1. Fetch Elections
        # Filter for active elections within the provided IDs
        try:
            elections = Election.objects.filter(id__in=election_ids, is_active=True)
            if not elections.exists():
                raise CommandError(f"No active elections found for IDs: {election_ids}")
        except Exception as e:
            raise CommandError(f"Error fetching elections: {e}")

        # Check if all provided election_ids were found
        found_election_ids = set(e.id for e in elections)
        missing_election_ids = set(election_ids) - found_election_ids
        if missing_election_ids:
            self.stdout.write(self.style.WARNING(f"Warning: The following election IDs were not found or are not active: {list(missing_election_ids)}"))
        
        # 2. Fetch Candidates
        try:
            candidates = Candidate.objects.filter(id__in=candidate_ids, is_active=True)
            if not candidates.exists():
                raise CommandError(f"No active candidates found for IDs: {candidate_ids}")
        except Exception as e:
            raise CommandError(f"Error fetching candidates: {e}")

        # Check if all provided candidate_ids were found
        found_candidate_ids = set(c.id for c in candidates)
        missing_candidate_ids = set(candidate_ids) - found_candidate_ids
        if missing_candidate_ids:
            self.stdout.write(self.style.WARNING(f"Warning: The following candidate IDs were not found or are not active: {list(missing_candidate_ids)}"))

        # 3. Fetch all voters (Users)
        # Exclude superusers if you only want 'voter' role users, adjust as needed.
        # For simplicity, we'll get all users who are not staff/superuser to act as voters.
        voters = User.objects.filter(is_staff=False, is_superuser=False).exclude(profile__role='admin') # Exclude users with admin profile role
        if not voters.exists():
            raise CommandError("No eligible voters found. Please create some users first.")

        # Convert voters to a list to use random.sample later
        voter_list = list(voters)

        total_votes_created = 0
        
        # Iterate through each selected election
        for election in elections:
            self.stdout.write(self.style.NOTICE(f"\nSeeding votes for Election: {election.get_election_type_display()} (ID: {election.id})"))
            
            # Get candidates linked to this specific election from the provided candidate_ids
            # This ensures we only try to vote for candidates that are actually part of this election.
            eligible_candidates_for_election = [
                c for c in candidates if c in election.candidates.all()
            ]
            
            if not eligible_candidates_for_election:
                self.stdout.write(self.style.WARNING(f"  No eligible candidates found among provided IDs for this election (ID: {election.id}). Skipping."))
                continue

            # Limit the number of voters to the available voters or num_votes_per_election
            num_voters_to_use = min(num_votes_per_election, len(voter_list))
            
            # Randomly select a subset of voters for this election
            # Ensure we don't pick more unique voters than available
            selected_voters_for_election = random.sample(voter_list, num_voters_to_use)
            
            votes_for_this_election = 0
            
            for voter in selected_voters_for_election:
                try:
                    # Randomly choose an eligible candidate for this election
                    candidate_to_vote_for = random.choice(eligible_candidates_for_election)
                    
                    # Create the vote
                    Vote.objects.create(
                        voter=voter,
                        election=election,
                        candidate=candidate_to_vote_for
                    )
                    votes_for_this_election += 1
                    total_votes_created += 1
                    self.stdout.write(self.style.SUCCESS(f"  - Vote created: {voter.username} voted for {candidate_to_vote_for.name} in {election.get_election_type_display()} election."))
                
                except IntegrityError:
                    self.stdout.write(self.style.WARNING(f"  - Skipped: {voter.username} has already voted in {election.get_election_type_display()} (ID: {election.id})."))
                except Exception as e:
                    self.stdout.write(self.style.ERROR(f"  - Error creating vote for {voter.username} in {election.get_election_type_display()}: {e}"))

            self.stdout.write(self.style.NOTICE(f"  Successfully created {votes_for_this_election} votes for Election ID: {election.id}."))

        self.stdout.write(self.style.SUCCESS(f"\nVote seeding completed. Total votes created: {total_votes_created}"))

