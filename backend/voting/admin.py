from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Profile, Candidate, Vote

# Register your models here.
@admin.register(User)
class UserAdmin(BaseUserAdmin):
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": ("username", "usable_password", "password1", "password2", "email", "first_name", "last_name"),
            },
        ),
    )

@admin.register(Profile)
class ProfileI(admin.ModelAdmin):
    list_display = ['user','first_name', 'last_name', 'profile_picture']


@admin.register(Candidate)
class CandidateAdmin(admin.ModelAdmin):
    list_display = ['name', 'role', 'campaign_slogan', 'photo', 'is_active', 'created_at', 'votes']
    list_filter = ['role', 'is_active']
    search_fields = ['name', 'campaign_slogan']
    ordering = ['-created_at']
    readonly_fields = ['created_at']
    list_per_page = 10

    def votes(self, obj):
        return obj.vote_set.count()
    votes.short_description = 'Votes'

@admin.register(Vote)
class VoteAdmin(admin.ModelAdmin):
    list_display = ['voter', 'candidate', 'timestamp']
    list_filter = ['candidate', 'timestamp']
    search_fields = ['voter__username', 'candidate__name']
    ordering = ['-timestamp']
    list_per_page = 20