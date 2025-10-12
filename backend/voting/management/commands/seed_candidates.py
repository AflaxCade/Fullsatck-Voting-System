from django.core.management.base import BaseCommand
from faker import Faker
from voting.models import Candidate
import random
class Command(BaseCommand):
    help = 'Seeds the Candidate model with fake data'

    def add_arguments(self, parser):
        parser.add_argument('total', type=int, help='Number of candidates to create')

    def handle(self, *args, **kwargs):
        total = kwargs['total']
        faker = Faker()

        roles = ['president', 'vice_president', 'secretary']
        slogans = [
            "For a better tomorrow!",
            "Together we can make a difference!",
            "Your voice matters!",
            "Empowering the future!",
            "Leadership with integrity!",
            "Innovation for progress!",
            "Unity in diversity!",
            "Building a brighter future!",
            "Your vote, your power!",
            "Together we rise!",
            "A vision for change!",
            "Strength in unity!",
            "Leading with purpose!",
            "Inspiring the next generation!",
            "Committed to excellence!",
        ]

        if total > len(slogans):
            self.stdout.write(self.style.ERROR(f'Cannot generate {total} unique slogans. Only {len(slogans)} unique names available.'))
            return
        
        salected_slogans = random.sample(slogans, total)

        # Create candidates
        for slogan in salected_slogans:
                Candidate.objects.create(
                    name=faker.name(),
                    role=random.choice(roles),
                    campaign_slogan=slogan,
                    email=faker.email(),
                    phone=faker.phone_number(),
                    address=faker.address(),
                )

        self.stdout.write(self.style.SUCCESS(f'Successfully created {total} fake candidates'))