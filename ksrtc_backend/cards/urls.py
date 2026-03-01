from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views, admin_views

router = DefaultRouter()
router.register(r'admin', admin_views.AdminCardViewSet, basename='admin-card')
router.register(r'', views.TravelCardViewSet, basename='card')

urlpatterns = [
    path('', include(router.urls)),
]
