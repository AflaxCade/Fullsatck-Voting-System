from django.utils import timezone
from django.utils.timezone import localtime, now
from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.decorators import action
from rest_framework import status
from .serializers import (
    CandidateSerializer,
    UpdateCandidateSerializer,
    ProfileSerializer,
    VoteSerializer,
    CreateVoteSerializer,
    ElectionSerializer,
    CreateElectionSerializer,
    UpdateElectionSerializer,
)
from .pagination import DefaultPagination
from .models import Candidate, Profile, Vote, Election
from django.db.models import Count, Prefetch
from django.core.exceptions import PermissionDenied

# Create your views here.


class ProfileViewSet(viewsets.ModelViewSet):
    queryset = Profile.objects.select_related("user")
    serializer_class = ProfileSerializer
    permission_classes = [IsAdminUser]
    pagination_class = DefaultPagination

    @action(detail=False, methods=["GET", "PUT"], permission_classes=[IsAuthenticated])
    def me(self, request):
        profile = Profile.objects.get(user_id=request.user.id)
        if request.method == "GET":
            serializer = ProfileSerializer(profile)
            return Response(serializer.data)

        elif request.method == "PUT":
            serializer = ProfileSerializer(profile, data=request.data)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data)


class CandidateViewSet(viewsets.ModelViewSet):
    http_method_names = ["get", "post", "put", "patch", "delete", "head", "options"]
    pagination_class = DefaultPagination

    def get_permissions(self):
        if self.request.method in ["POST", "PUT", "PATCH", "DELETE"]:
            return [IsAdminUser()]
        return [IsAuthenticated()]

    def get_queryset(self):
        base_queryset = Candidate.objects.annotate(vote_count=Count("vote"))
        if self.request.user.is_staff:
            return base_queryset
        return base_queryset.filter(is_active=True)

    def get_serializer_class(self):
        if self.request.method in ["PATCH", "PUT"]:
            return UpdateCandidateSerializer
        return CandidateSerializer


class ElectionViewSet(viewsets.ModelViewSet):
    pagination_class = DefaultPagination

    def get_permissions(self):
        if self.request.method in ["POST", "PUT", "PATCH", "DELETE"]:
            return [IsAdminUser()]
        return [IsAuthenticated()]

    def create(self, request, *args, **kwargs):
        serializer = CreateElectionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        election = serializer.save()
        serializer = ElectionSerializer(election)
        return Response(serializer.data)

    def get_serializer_class(self):
        if self.request.method == "POST":
            return CreateElectionSerializer
        elif self.request.method in ["PATCH", "PUT"]:
            return UpdateElectionSerializer
        return ElectionSerializer

    def get_queryset(self):
        candidate_qs = Candidate.objects.annotate(vote_count=Count("vote"))
        if self.request.user.is_staff:
            return Election.objects.prefetch_related(
                Prefetch("candidates", queryset=candidate_qs)
            )
        return Election.objects.filter(is_active=True).prefetch_related(
            Prefetch("candidates", queryset=candidate_qs.filter(is_active=True))
        )

    @action(detail=True, methods=["get"], permission_classes=[IsAdminUser])
    def results(self, request, pk=None):
        now = timezone.now()
        # Annotate candidates with vote count
        candidate_qs = Candidate.objects.annotate(vote_count=Count("vote"))

        # Prefetch candidates into the election object
        election = Election.objects.prefetch_related(
            Prefetch("candidates", queryset=candidate_qs)
        ).get(pk=pk)

        # Check if the election has ended
        if (
            election.end_date is None or now < election.end_date
        ) and not request.user.is_staff:
            return Response(
                {
                    "detail": "Election results are not available until the election ends."
                },
                status=status.HTTP_403_FORBIDDEN,  # Use 403 Forbidden for permission issues
            )

        candidates = list(election.candidates.all())

        # Calculate total votes for the election
        total_votes = sum(c.vote_count for c in candidates)

        # Prepare results sorted by most votes
        results = sorted(
            [
                {
                    "candidate": c.name,
                    "role": c.get_role_display(),
                    "votes": c.vote_count,
                    "percentage": (
                        round((c.vote_count / total_votes) * 100, 2)
                        if total_votes > 0
                        else 0.0
                    ),
                }
                for c in candidates
            ],
            key=lambda x: x["votes"],
            reverse=True,
        )

        return Response(
            {
                "election": election.get_election_type_display(),
                "total_votes": total_votes,
                "results": results,
            }
        )


class VoteViewSet(viewsets.ModelViewSet):
    http_method_names = ["get", "post", "head", "options"]
    pagination_class = DefaultPagination
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Vote.objects.select_related("candidate", "election")
        return Vote.objects.filter(voter=user).select_related("candidate", "election")

    def get_serializer_class(self):
        if self.request.method == "POST":
            return CreateVoteSerializer
        return VoteSerializer

    def create(self, request, *args, **kwargs):
        serializer = CreateVoteSerializer(
            data=request.data, context={"user": self.request.user}
        )
        serializer.is_valid(raise_exception=True)
        vote = serializer.save()
        serializer = VoteSerializer(vote)
        return Response(serializer.data)
