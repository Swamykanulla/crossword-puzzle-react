from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import ApiLoginView, ApiLogoutView, ApiMeView, ApiOtpRequestView, ApiOtpVerifyView, HealthView
from .game_views import (
    CrosswordGridViewSet, GameSessionViewSet, PlayerScoreViewSet, GameShareViewSet
)

# Game API Router
router = DefaultRouter()
router.register(r'grids', CrosswordGridViewSet, basename='crosswordgrid')
router.register(r'games', GameSessionViewSet, basename='gamesession')
router.register(r'scores', PlayerScoreViewSet, basename='playerscore')
router.register(r'shares', GameShareViewSet, basename='gameshare')

urlpatterns = [
    path('', HealthView.as_view(), name='health'),
    path('api/login', ApiLoginView.as_view(), name='api_login'),
    path('api/otp/request', ApiOtpRequestView.as_view(), name='api_otp_request'),
    path('api/otp/verify', ApiOtpVerifyView.as_view(), name='api_otp_verify'),
    path('api/me', ApiMeView.as_view(), name='api_me'),
    path('api/logout', ApiLogoutView.as_view(), name='api_logout'),
    # Game API endpoints
    path('api/game/', include(router.urls)),
]
