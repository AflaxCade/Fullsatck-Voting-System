from django.core.management.base import BaseCommand
from faker import Faker
from voting.models import User
import random

class Command(BaseCommand):
    help = 'Seeds the Users model with fake data'

    def add_arguments(self, parser):
        parser.add_argument('total', type=int, help='Number of Users to create')

    def handle(self, *args, **kwargs):
        total = kwargs['total']
        faker = Faker()

    
        for _ in range(total):
                first_name = faker.first_name()
                last_name = faker.last_name()
                username = faker.user_name() #username = fake.unique.user_name()
                email = faker.unique.email()
                password = 'pass12345'  # Default password, can be changed later

                if not User.objects.filter(email=email).exists():
                # Create user
                    User.objects.create_user(
                        username=username,
                        email=email,
                        password=password,
                        first_name=first_name,
                        last_name=last_name
                    )
                    self.stdout.write(self.style.SUCCESS(f'Successfully created user: {username}'))
                else:
                    self.stdout.write(self.style.WARNING(f'User with email {email} already exists. Skipping creation.'))
        self.stdout.write(self.style.SUCCESS(f'Successfully created {total} fake users'))