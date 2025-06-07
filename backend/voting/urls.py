from rest_framework.routers import DefaultRouter
from .views import CandidateViewSet, ProfileViewSet


router = DefaultRouter()
router.register('candidates', CandidateViewSet, basename='candidate')
router.register('profiles', ProfileViewSet, basename='profile')

urlpatterns = router.urls