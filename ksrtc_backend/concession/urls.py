from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views, admin_views

router = DefaultRouter()
router.register(r'admin', admin_views.AdminConcessionViewSet, basename='admin-concession')
router.register(r'', views.ConcessionViewSet, basename='concession')

urlpatterns = [
    path('', include(router.urls)),
]
