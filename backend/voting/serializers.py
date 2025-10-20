import requests
from rest_framework import serializers
from .models import Candidate, Election, Profile, Vote
from djoser.serializers import (
    UserSerializer as BaseUserSerializer,
    UserCreateSerializer as BaseUserCreateSerializer,
)
from django.utils import timezone
from django.contrib.auth import get_user_model
from ipware import get_client_ip
from ipaddress import ip_address as parse_ip
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()

IP_GEOLOCATION_URL = "http://ip-api.com/json/{ip}"

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        # Add custom claims
        token['role'] = user.profile.role

        return token


class UserCreateSerializer(BaseUserCreateSerializer):
    class Meta(BaseUserCreateSerializer.Meta):
        fields = ["id", "username", "password", "email", "first_name", "last_name", "address", "phone"]
        read_only_fields = ["id"]


class UserSerializer(BaseUserSerializer):
    class Meta(BaseUserSerializer.Meta):
        fields = ["id", "username", "email", "first_name", "last_name", "address", "phone"]


class ProfileSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(read_only=True)
    username = serializers.CharField(source="user.username", required=False, allow_blank=True)
    first_name = serializers.CharField(source="user.first_name", required=False, allow_blank=True)
    last_name = serializers.CharField(source="user.last_name", required=False, allow_blank=True)
    email = serializers.EmailField(source="user.email", required=False)
    address = serializers.CharField(source="user.address", required=False, allow_blank=True)
    phone = serializers.CharField(source="user.phone", required=False, allow_blank=True)
    date_joined = serializers.DateTimeField(source="user.date_joined", read_only=True)
    is_active = serializers.BooleanField(source="user.is_active", required=False)

    class Meta:
        model = Profile
        fields = [
            "id",
            "user_id",
            "username",
            "role",
            "first_name",
            "last_name",
            "email",
            "address",
            "phone",
            "profile_picture",
            "date_joined",
            "is_active",
        ]
        read_only_fields = ["role"]

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        user = instance.user
        request = self.context.get("request")

        new_username = user_data.get("username")

        if new_username and new_username != user.username:
            if User.objects.filter(username=new_username).exclude(id=user.id).exists():
                raise serializers.ValidationError(
                    {"username": "This username is already taken."}
                )

        # Update fields safely
        fields_to_update = [
            "username",
            "first_name",
            "last_name",
            "email",
            "address",
            "phone",
        ]

        # Only allow admins to update 'is_active'
        if request and request.user.is_staff:
            fields_to_update.append("is_active")

        for field in fields_to_update:
            if field in user_data:
                setattr(user, field, user_data[field])

        user.save()

        instance = super().update(instance, validated_data)

        return instance


class CandidateSerializer(serializers.ModelSerializer):
    role_display = serializers.CharField(source="get_role_display", read_only=True)
    role = serializers.ChoiceField(choices=Candidate.ROLE_CHOICES, write_only=True)
    votes = serializers.IntegerField(source="vote_count", read_only=True)

    class Meta:
        model = Candidate
        fields = [
            "id",
            "name",
            "role",
            "role_display",
            "email",
            "phone",
            "address",
            "campaign_slogan",
            "photo",
            "votes",
            "is_active",
            "created_at",
        ]
        read_only_fields = ["id", "created_at", "is_active"]


class UpdateCandidateSerializer(serializers.ModelSerializer):
    role_display = serializers.CharField(source="get_role_display", read_only=True)

    class Meta:
        model = Candidate
        fields = [
            "id",
            "name",
            "role",
            "role_display",
            "email",
            "phone",
            "address",
            "campaign_slogan",
            "photo",
            "is_active",
        ]
        read_only_fields = ["id", "created_at"]


class SimpleCandidateSerializer(serializers.ModelSerializer):
    votes = serializers.IntegerField(source="vote_count", read_only=True)
    role_display = serializers.CharField(source="get_role_display", read_only=True)

    class Meta:
        model = Candidate
        fields = ["id", "name", "role_display", "campaign_slogan", "photo", "votes"]


class ElectionSerializer(serializers.ModelSerializer):
    candidates = SimpleCandidateSerializer(many=True, read_only=True)
    election_type = serializers.CharField(
        source="get_election_type_display", read_only=True
    )

    class Meta:
        model = Election
        fields = [
            "id",
            "election_type",
            "candidates",
            "start_date",
            "end_date",
            "created_at",
            "is_active",
        ]
        read_only_fields = ["id", "created_at"]


class CreateElectionSerializer(serializers.ModelSerializer):
    candidates = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Candidate.objects.all()
    )

    class Meta:
        model = Election
        fields = ["election_type", "candidates", "start_date", "end_date"]


class UpdateElectionSerializer(serializers.ModelSerializer):
    candidates = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Candidate.objects.all()
    )

    class Meta:
        model = Election
        fields = ["election_type", "candidates", "start_date", "end_date", "is_active"]
        read_only_fields = ["id", "created_at"]


class SimpleElectionSerializer(serializers.ModelSerializer):
    election_type = serializers.CharField(
        source="get_election_type_display", read_only=True
    )

    class Meta:
        model = Election
        fields = [
            "id",
            "election_type",
            "start_date",
        ]


class SimpleVoterSerializer(serializers.ModelSerializer):
    photo = serializers.ImageField(source="profile.profile_picture", read_only=True)

    class Meta:
        model = User
        fields = ["id", "first_name", "last_name", "email", "photo"]


class VoteSerializer(serializers.ModelSerializer):
    candidate = SimpleCandidateSerializer(read_only=True)
    election = SimpleElectionSerializer(read_only=True)
    voter = SimpleVoterSerializer(read_only=True)

    class Meta:
        model = Vote
        fields = ["id", "voter", "election", "candidate", "ipAddress", "location", "device", "timestamp"]


class CreateVoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vote
        fields = ["election", "candidate"]

    def save(self, **kwargs):
        user = self.context["user"]
        request = self.context["request"]
        election = self.validated_data["election"]
        candidate = self.validated_data["candidate"]

        # --- New logic to capture data ---
        
        # 1. Capture device information using django-user-agents
        user_agent = request.user_agent
        device_info = f"{user_agent.browser.family} on {user_agent.os.family} {user_agent.os.version_string}"

        # 2. Capture IP address and get geolocation from IP-API
        client_ip, is_routable = get_client_ip(request)
        ip_address = client_ip if client_ip else None

        location_info = ""
        # Check if IP is a public, routable address before calling the external API
        if ip_address and parse_ip(ip_address).is_private is False:
            try:
                response = requests.get(IP_GEOLOCATION_URL.format(ip=ip_address), timeout=5)
                response.raise_for_status()  # Raises an HTTPError if the status is 4xx or 5xx
                data = response.json()
                if data.get("status") == "success":
                    location_info = f"{data.get('city', 'Unknown')}, {data.get('country', 'Unknown')}"
                else:
                    location_info = "Geolocation failed"
            except requests.RequestException:
                location_info = "Geolocation API request failed"
        else:
            location_info = "Private IP address (Development)"


        # Ensure that candidate belongs to the election
        if not election.candidates.filter(id=candidate.id).exists():
            raise serializers.ValidationError(
                "The selected candidate does not belong to the specified election."
            )


        # Check if the user has already voted in this election
        if Vote.objects.filter(voter=user, election=election).exists():
            raise serializers.ValidationError(
                "You have already voted in this election."
            )
        
        # Only allow voting during the active period
        now = timezone.now()
        
        if not election.is_active:
            raise serializers.ValidationError("This election is not active.")

        if now < election.start_date:
            raise serializers.ValidationError(
                f"Election has not started yet. You can't vote early."
            )

        if now > election.end_date:
            raise serializers.ValidationError(
                f"Election has already ended. Voting is closed."
            )

        vote = Vote.objects.create(
            voter=user,
            election=election,
            candidate=candidate,
            device=device_info,
            ipAddress=ip_address,
            location=location_info
        )
        return vote
