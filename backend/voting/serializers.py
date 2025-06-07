from rest_framework import serializers
from .models import Candidate
from djoser.serializers import UserSerializer as BaseUserSerializer,  UserCreateSerializer as BaseUserCreateSerializer



class UserCreateSerializer(BaseUserCreateSerializer):
    class Meta(BaseUserCreateSerializer.Meta):
        fields = ['id', 'username', 'password', 'email', 'first_name', 'last_name']
        read_only_fields = ['id']


class CandidateSerializer(serializers.ModelSerializer):
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    role = serializers.ChoiceField(choices=Candidate.ROLE_CHOICES, write_only=True)
    class Meta:
        model = Candidate
        fields = ['id', 'name', 'role', 'role_display', 'campaign_slogan', 'photo', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at', 'is_active']