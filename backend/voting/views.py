from django.db.models import Q, Sum
from django.utils import timezone
from django.shortcuts import get_object_or_404
from django.contrib.auth import get_user_model
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import OuterRef, Subquery, IntegerField
from rest_framework import viewsets, views
from rest_framework.filters import SearchFilter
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
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import CustomTokenObtainPairSerializer
from django.shortcuts import render

# Create your views here.

User = get_user_model()


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class ProfileViewSet(viewsets.ModelViewSet):
    queryset = Profile.objects.select_related("user")
    serializer_class = ProfileSerializer
    permission_classes = [IsAdminUser]
    pagination_class = DefaultPagination

    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = ["user__is_active", "role"]
    search_fields = ["user__first_name", "user__last_name", "user__username", "user__email"]


    def create(self, request, *args, **kwargs):
        return Response(
            {
                "detail": "Profile creation is handled automatically and is not allowed via this endpoint."
            },
            status=status.HTTP_405_METHOD_NOT_ALLOWED,
        )

    @action(detail=False, methods=["GET", "PUT", "PATCH"], permission_classes=[IsAuthenticated])
    def me(self, request):
        profile = get_object_or_404(
            Profile.objects.select_related("user"), user=request.user
        )

        if request.method == "GET":
            serializer = self.get_serializer(profile)
            return Response(serializer.data)

        elif request.method in ["PUT", "PATCH"]:
            partial = request.method == "PATCH"
            serializer = self.get_serializer(
                profile, data=request.data, partial=partial
            )
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data)

        return Response(status=status.HTTP_405_METHOD_NOT_ALLOWED)


class CandidateViewSet(viewsets.ModelViewSet):
    http_method_names = ["get", "post", "put", "patch", "delete", "head", "options"]
    pagination_class = DefaultPagination
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = ["is_active", "role"]
    search_fields = ["id", "name"]

    def get_permissions(self):
        if self.request.method in ["POST", "PUT", "PATCH", "DELETE"]:
            return [IsAdminUser()]
        return [IsAuthenticated()]

    def get_queryset(self):
            return Candidate.objects.annotate(vote_count=Count("vote")).order_by(
                "-created_at", "role"
            )

    def get_serializer_class(self):
        if self.request.method in ["PATCH", "PUT"]:
            return UpdateCandidateSerializer
        return CandidateSerializer
    
    @action(detail=False, methods=["get"], permission_classes=[IsAuthenticated])
    def active(self, request):
        queryset = Candidate.objects.filter(is_active=True).order_by("-created_at", "role")
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


class ElectionViewSet(viewsets.ModelViewSet):
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = ["election_type"]
    search_fields = ["id", "candidates__name"]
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
        # Annotate candidates with vote_count for each election using Subquery
        vote_count_subquery = Vote.objects.filter(
            candidate=OuterRef('pk'),
            election=OuterRef('elections__pk')
        ).values('candidate').annotate(
            count=Count('pk')
        ).values('count')[:1]

        candidate_qs = Candidate.objects.only(
            "id", "name", "role", "campaign_slogan", "photo"
        ).annotate(
            vote_count=Subquery(vote_count_subquery, output_field=IntegerField())
        )

        return Election.objects.prefetch_related(
            Prefetch("candidates", queryset=candidate_qs)
        )

    @action(detail=True, methods=["get"], permission_classes=[IsAdminUser])
    def results(self, request, pk=None):
        now = timezone.now()
        # Get the election
        election = get_object_or_404(
            Election.objects.prefetch_related("candidates"), pk=pk
        )

        # Check if the election has ended
        if (
            election.end_date is None or now < election.end_date
        ) and not request.user.is_staff:
            return Response(
                {
                    "detail": "Election results are not available until the election ends."
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        # Annotate each candidate with vote count for this election only
        candidates = election.candidates.annotate(
            vote_count=Count("vote", filter=Q(vote__election=election))
        ).order_by("-vote_count")

        total_votes = candidates.aggregate(total=Sum("vote_count"))["total"] or 0

        # Prepare results sorted by most votes
        results = [
            {
                "id": c.id,
                "candidate_name": c.name,
                "role": c.get_role_display(),
                "votes": c.vote_count,
                "percentage": (
                    round((c.vote_count / total_votes) * 100, 2) if total_votes else 0.0
                ),
                "photo": request.build_absolute_uri(c.photo.url) if c.photo else None,
            }
            for c in candidates
        ]

        return Response(
            {
                "election": election.get_election_type_display(),
                "total_votes": total_votes,
                "results": results,
                "start_date": election.start_date,
                "end_date": election.end_date,
            }
        )


class VoteViewSet(viewsets.ModelViewSet):
    http_method_names = ["get", "post", "head", "options"]
    pagination_class = DefaultPagination
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = ["election__election_type"]
    search_fields = ["candidate__name", "voter__id", "voter__first_name", "voter__last_name"]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Vote.objects.select_related(
                "candidate", "election", "voter", "voter__profile"
            )
        return Vote.objects.filter(voter=user).select_related(
            "candidate", "election", "voter", "voter__profile"
        )

    def get_serializer_class(self):
        if self.request.method == "POST":
            return CreateVoteSerializer
        return VoteSerializer

    def create(self, request, *args, **kwargs):
        serializer = CreateVoteSerializer(
            data=request.data, context={"user": self.request.user, "request": request}
        )
        serializer.is_valid(raise_exception=True)
        vote = serializer.save()
        serializer = VoteSerializer(vote)
        return Response(serializer.data)
    

class AdminDeleteUserView(views.APIView):
    permission_classes = [IsAdminUser]

    def delete(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
            user.delete()
            return Response({"detail": "User deleted successfully."}, status=status.HTTP_204_NO_CONTENT)
        except User.DoesNotExist:
            return Response({"detail": "User not found."}, status=status.HTTP_404_NOT_FOUND)


class LogoutView(views.APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if refresh_token is None:
                return Response(
                    {"detail": "Refresh token is required."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            token = RefreshToken(refresh_token)
            token.blacklist()

            return Response(
                {"detail": "Successfully logged out."},
                status=status.HTTP_205_RESET_CONTENT,
            )
        except Exception:
            return Response(
                {"detail": "Invalid token."}, status=status.HTTP_400_BAD_REQUEST
            )


def index(request):
    return render(request, "voting/index.html")
