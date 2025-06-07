from rest_framework import viewsets
from rest_framework.mixins import CreateModelMixin, RetrieveModelMixin, UpdateModelMixin
from rest_framework.response import Response
from .serializers import CandidateSerializer, ProfileSerializer
from .pagination import DefaultPagination
from .models import Candidate, Profile

# Create your views here.

class CandidateViewSet(viewsets.ModelViewSet):
    queryset = Candidate.objects.all()
    serializer_class = CandidateSerializer
    pagination_class = DefaultPagination

    def get_queryset(self):
        return self.queryset.filter(is_active=True)
    

class ProfileViewSet(CreateModelMixin, RetrieveModelMixin, UpdateModelMixin, viewsets.GenericViewSet):
    queryset = Profile.objects.all()
    serializer_class = ProfileSerializer

