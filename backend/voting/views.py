from rest_framework import viewsets
from rest_framework.response import Response
from .serializers import CandidateSerializer
from .pagination import DefaultPagination
from .models import Candidate

# Create your views here.

class CandidateViewSet(viewsets.ModelViewSet):
    queryset = Candidate.objects.all()
    serializer_class = CandidateSerializer
    pagination_class = DefaultPagination

    def get_queryset(self):
        return self.queryset.filter(is_active=True)
