from django.contrib import admin
from django.db.models import Count
from django.utils.html import format_html
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Profile, Candidate, Vote, Election


# Register your models here.
@admin.register(User)
class UserAdmin(BaseUserAdmin):
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": (
                    "username",
                    "usable_password",
                    "password1",
                    "password2",
                    "email",
                    "first_name",
                    "last_name",
                    "address",
                    "phone",
                ),
            },
        ),
    )
    fieldsets = BaseUserAdmin.fieldsets + (
        ("Additional Info", {"fields": ("address", "phone")}),
    )
    list_per_page = 20


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = [
        "user_id",
        "user",
        "first_name",
        "last_name",
        "role",
        "profile_picture",
    ]
    autocomplete_fields = ["user"]
    list_per_page = 20
    ordering = ["user_id"]
    search_fields = [
        "user__username",
        "user__email",
        "user__first_name",
        "user__last_name",
    ]


@admin.register(Candidate)
class CandidateAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "name",
        "role",
        "campaign_slogan",
        "is_active",
        "created_at",
        "votes",
    ]
    list_editable = ["is_active", "role"]
    list_filter = ["role", "is_active"]
    search_fields = ["name", "campaign_slogan"]
    ordering = ["-created_at"]
    readonly_fields = ["created_at"]
    list_per_page = 20

    def get_queryset(self, request):
        # annotate the queryset with a 'votes_count' field
        queryset = super().get_queryset(request)
        queryset = queryset.annotate(votes_count=Count("vote"))
        return queryset

    @admin.display(ordering="votes_count")
    def votes(self, obj):
        # return the annotated field
        return obj.votes_count


@admin.register(Election)
class ElectionAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "election_type",
        "start_date",
        "end_date",
        "is_active",
        "created_at",
    ]
    list_filter = ["election_type", "is_active", "start_date", "end_date"]
    list_editable = ["is_active"]
    search_fields = ["election_type"]
    ordering = ["-created_at"]
    list_per_page = 20
    autocomplete_fields = ["candidates"]


@admin.register(Vote)
class VoteAdmin(admin.ModelAdmin):
    list_display = ["id", "voter", "election", "candidate", "timestamp"]
    list_filter = ["election__election_type", "timestamp"]
    autocomplete_fields = ["candidate", "voter"]
    search_fields = ["voter__username", "candidate__name"]
    ordering = ["-timestamp"]
    list_per_page = 20
