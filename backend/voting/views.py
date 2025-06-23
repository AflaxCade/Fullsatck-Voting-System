from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.decorators import action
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

# Create your views here.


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


class VoteViewSet(viewsets.ModelViewSet):
    http_method_names = ["get", "post", "delete", "head", "options"]

    def get_permissions(self):
        if self.request.method in ["DELETE"]:
            return [IsAdminUser()]
        return [IsAuthenticated()]

    def create(self, request, *args, **kwargs):
        serializer = CreateVoteSerializer(
            data=request.data, context={"user": self.request.user}
        )
        serializer.is_valid(raise_exception=True)
        vote = serializer.save()
        serializer = VoteSerializer(vote)
        return Response(serializer.data)

    def get_serializer_class(self):
        if self.request.method == "POST":
            return CreateVoteSerializer
        return VoteSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Vote.objects.select_related("candidate")
        return Vote.objects.filter(voter=user).select_related("candidate")
