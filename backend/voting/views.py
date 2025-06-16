from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.decorators import action
from .serializers import CandidateSerializer, ProfileSerializer, VoteSerializer, CreateVoteSerializer, UpdatedVoteSerializer,ElectionSerializer, CreateElectionSerializer
from .pagination import DefaultPagination
from .models import Candidate, Profile, Vote, Election

# Create your views here.

class CandidateViewSet(viewsets.ModelViewSet):
    queryset = Candidate.objects.all()
    serializer_class = CandidateSerializer
    pagination_class = DefaultPagination
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return self.queryset.filter(is_active=True)
    

class ProfileViewSet(viewsets.ModelViewSet):
    queryset = Profile.objects.all()
    serializer_class = ProfileSerializer
    permission_classes = [IsAdminUser]

    @action(detail=False, methods=['GET', 'PUT'], permission_classes=[IsAuthenticated])
    def me(self, request):
        profile = Profile.objects.get(user_id=request.user.id)
        if request.method == 'GET':
            serializer = ProfileSerializer(profile)
            return Response(serializer.data)
        
        elif request.method == 'PUT':
            serializer = ProfileSerializer(profile, data=request.data)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data)
        

class ElectionViewSet(viewsets.ModelViewSet):
    queryset = Election.objects.prefetch_related('candidates')
    serializer_class = ElectionSerializer
    pagination_class = DefaultPagination

    def create(self, request, *args, **kwargs):
        serializer = CreateElectionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        election = serializer.save()
        serializer = ElectionSerializer(election)
        return Response(serializer.data)
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return CreateElectionSerializer
        return ElectionSerializer


class VoteViewSet(viewsets.ModelViewSet):
    http_method_names = ['get', 'post', 'patch', 'delete', 'head', 'options']

    def get_permissions(self):
        if self.request.method in ['PATCH', 'DELETE']:
            return [IsAdminUser()]
        return [IsAuthenticated()]

    def create(self, request, *args, **kwargs):
        serializer = CreateVoteSerializer(data=request.data, context={"user": self.request.user})
        serializer.is_valid(raise_exception=True)
        vote = serializer.save()
        serializer = VoteSerializer(vote)
        return Response(serializer.data)

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return CreateVoteSerializer
        elif self.request.method in ['PATCH']:
            return UpdatedVoteSerializer
        return VoteSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Vote.objects.select_related('candidate')
        return Vote.objects.filter(voter=user).select_related('candidate')