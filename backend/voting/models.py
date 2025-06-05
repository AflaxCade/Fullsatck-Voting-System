from django.db import models
from django.contrib import admin
from django.contrib.auth.models import AbstractUser
from .validators import validate_file_size

# Create your models here.

class User(AbstractUser):
    email = models.EmailField(unique=True)


class Profile(models.Model):

    ROLE_CHOICES = (
        ('voter', 'Voter'),
        ('admin', 'Admin'),
    )

    user = models.OneToOneField(User, on_delete=models.CASCADE)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='voter')
    profile_picture = models.ImageField(upload_to='profile_pictures/', default="profile_pictures/profile.jpg", validators=[validate_file_size])

    def __str__(self):
        return self.user.username

    @admin.display(ordering='user__first_name')
    def first_name(self):
        return self.user.first_name
    
    @admin.display(ordering='user__last_name')
    def last_name(self):
        return self.user.last_name