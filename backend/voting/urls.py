from rest_framework.routers import DefaultRouter
from .views import CandidateViewSet, ProfileViewSet, VoteViewSet, ElectionViewSet


router = DefaultRouter()
router.register('candidates', CandidateViewSet, basename='candidate')
router.register('profiles', ProfileViewSet, basename='profile')
router.register('elections', ElectionViewSet, basename='election')
router.register('votes', VoteViewSet, basename='vote')

urlpatterns = router.urls