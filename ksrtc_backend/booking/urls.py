from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views, admin_views

router = DefaultRouter()
router.register(r'admin', admin_views.AdminBookingViewSet, basename='admin-booking')
router.register(r'locks', views.SeatLockViewSet, basename='seat-lock')
router.register(r'', views.BookingViewSet, basename='booking')

urlpatterns = [
    path('', include(router.urls)),
]
