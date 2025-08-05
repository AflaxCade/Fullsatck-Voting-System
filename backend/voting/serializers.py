from rest_framework import serializers
from .models import Candidate, Election, Profile, Vote
from djoser.serializers import (
    UserSerializer as BaseUserSerializer,
    UserCreateSerializer as BaseUserCreateSerializer,
)
from django.utils import timezone
from django.contrib.auth import get_user_model
User = get_user_model()


class UserCreateSerializer(BaseUserCreateSerializer):
    class Meta(BaseUserCreateSerializer.Meta):
        fields = ["id", "username", "password", "email", "first_name", "last_name"]
        read_only_fields = ["id"]


class UserSerializer(BaseUserSerializer):
    class Meta(BaseUserSerializer.Meta):
        fields = ["id", "username", "email", "first_name", "last_name"]


class ProfileSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(read_only=True)
    username = serializers.CharField(source="user.username", required=False, allow_blank=True)
    first_name = serializers.CharField(source="user.first_name", required=False, allow_blank=True)
    last_name = serializers.CharField(source="user.last_name", required=False, allow_blank=True)
    email = serializers.EmailField(source="user.email", required=False)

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
            "profile_picture",
        ]
        read_only_fields = ["role"]

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        user = instance.user

        new_username = user_data.get('username')
        
        if new_username and new_username != user.username:
            if User.objects.filter(username=new_username).exclude(id=user.id).exists():
                raise serializers.ValidationError({"username": "This username is already taken."})

        # Update fields safely
        for field in ['username', 'first_name', 'last_name', 'email']:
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
            "campaign_slogan",
            "photo",
            "is_active",
        ]
        read_only_fields = ["id", "created_at"]


class SimpleCandidateSerializer(serializers.ModelSerializer):
    votes = serializers.IntegerField(source="vote_count", read_only=True)

    class Meta:
        model = Candidate
        fields = ["id", "name", "role", "votes"]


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
        ]


class VoteSerializer(serializers.ModelSerializer):
    candidate = SimpleCandidateSerializer(read_only=True)
    election = SimpleElectionSerializer(read_only=True)

    class Meta:
        model = Vote
        fields = ["id", "voter", "election", "candidate", "timestamp"]


class CreateVoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vote
        fields = ["election", "candidate"]

    def save(self, **kwargs):
        user = self.context["user"]
        election = self.validated_data["election"]
        candidate = self.validated_data["candidate"]

        # Ensure that candidate belongs to the election
        if not election.candidates.filter(id=candidate.id).exists():
            raise serializers.ValidationError(
                "The selected candidate does not belong to the specified election."
            )

        # Only allow voting during the active period
        now = timezone.now()
        if not (election.is_active and election.start_date <= now <= election.end_date):
            raise serializers.ValidationError(f"Voting is only allowed between {election.start_date} and {election.end_date}.")

        # Check if the user has already voted in this election
        if Vote.objects.filter(voter=user, election=election).exists():
            raise serializers.ValidationError(
                "You have already voted in this election."
            )

        # Create the vote
        vote = Vote.objects.create(voter=user, election=election, candidate=candidate)
        return vote
