from rest_framework import serializers
from .models import Candidate, Election, Profile, Vote
from djoser.serializers import (
    UserSerializer as BaseUserSerializer,
    UserCreateSerializer as BaseUserCreateSerializer,
)


class UserCreateSerializer(BaseUserCreateSerializer):
    class Meta(BaseUserCreateSerializer.Meta):
        fields = ["id", "username", "password", "email", "first_name", "last_name"]
        read_only_fields = ["id"]


class UserSerializer(BaseUserSerializer):
    class Meta(BaseUserSerializer.Meta):
        fields = ["id", "username", "email", "first_name", "last_name"]


class ProfileSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(read_only=True)
    first_name = serializers.CharField(source="user.first_name", read_only=True)
    last_name = serializers.CharField(source="user.last_name", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = Profile
        fields = [
            "id",
            "user_id",
            "role",
            "first_name",
            "last_name",
            "email",
            "profile_picture",
        ]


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


class VoteSerializer(serializers.ModelSerializer):
    candidate = SimpleCandidateSerializer(read_only=True)

    class Meta:
        model = Vote
        fields = ["id", "voter", "candidate", "timestamp"]


class CreateVoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vote
        fields = ["candidate"]

    def save(self, **kwargs):
        user = self.context["user"]
        candidate = self.validated_data["candidate"]
        if Vote.objects.filter(voter=user, candidate__role=candidate.role).exists():
            raise serializers.ValidationError("You have already voted for this role.")
        vote, created = Vote.objects.get_or_create(voter=user, candidate=candidate)
        return vote
