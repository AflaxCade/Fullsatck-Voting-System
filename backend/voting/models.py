from django.db import models
from django.contrib import admin
from django.contrib.auth.models import AbstractUser
from .validators import validate_file_size

# Create your models here.


class User(AbstractUser):
    email = models.EmailField(unique=True)
    address = models.CharField(max_length=255, blank=True, null=True)
    phone = models.CharField(max_length=20, blank=True, null=True)

    class Meta:
        ordering = ["username"] 


class Profile(models.Model):

    ROLE_CHOICES = (
        ("voter", "Voter"),
        ("admin", "Admin"),
    )

    user = models.OneToOneField(User, on_delete=models.CASCADE)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default="voter")
    profile_picture = models.ImageField(
        upload_to="profile_pictures/",
        default="profile_pictures/profile.jpg",
        validators=[validate_file_size],
    )

    def __str__(self):
        return self.user.username
    
    class Meta:
        ordering = ["user__first_name", "user__last_name"]

    @admin.display(ordering="user__first_name")
    def first_name(self):
        return self.user.first_name

    @admin.display(ordering="user__last_name")
    def last_name(self):
        return self.user.last_name


class Candidate(models.Model):
    ROLE_CHOICES = (
        ("president", "President"),
        ("vice_president", "Vice President"),
        ("secretary", "Secretary"),
    )
    name = models.CharField(max_length=100)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    email = models.EmailField(unique=True, blank=True, null=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    address = models.CharField(max_length=255, blank=True, null=True)
    campaign_slogan = models.CharField(max_length=200)
    photo = models.ImageField(
        upload_to="candidate_photos/",
        validators=[validate_file_size],
        default="profile_pictures/profile.jpg",
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.get_role_display()}"
    
    class Meta:
        ordering = ["-created_at", "role"]


class Election(models.Model):
    ELECTION_TYPE_CHOICES = [
        ("PR", "Presidential"),
        ("VP", "Vice Presidential"),
        ("SC", "Secretary"),
    ]

    election_type = models.CharField(max_length=2, choices=ELECTION_TYPE_CHOICES)
    candidates = models.ManyToManyField("Candidate", related_name="elections")
    is_active = models.BooleanField(default=True)
    start_date = models.DateTimeField(null=True, blank=True)
    end_date = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("election_type", "start_date", "end_date")
        ordering = ["-start_date", "-created_at"]

    def __str__(self):
        return f"{self.get_election_type_display()} Election"


class Vote(models.Model):
    voter = models.ForeignKey(User, on_delete=models.CASCADE)
    election = models.ForeignKey(Election, on_delete=models.CASCADE)
    candidate = models.ForeignKey(Candidate, on_delete=models.CASCADE)
    timestamp = models.DateTimeField(auto_now_add=True)
    ipAddress = models.GenericIPAddressField(
        blank=True, null=True, verbose_name="IP Address"
    )
    location = models.CharField(max_length=255, blank=True)
    device = models.CharField(max_length=255, blank=True)

    class Meta:
        unique_together = ("voter", "election")
        ordering = ["-timestamp"]

    def __str__(self):
        return f"{self.voter.username} voted for {self.candidate.name}"
