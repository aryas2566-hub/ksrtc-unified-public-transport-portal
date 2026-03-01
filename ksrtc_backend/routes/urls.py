from django.urls import path, include
from rest_framework.routers import DefaultRouter
from routes import views

router = DefaultRouter()
router.register(r'routes', views.RouteViewSet)
router.register(r'buses', views.BusViewSet)
router.register(r'schedules', views.ScheduleViewSet)
router.register(r'reviews', views.BusReviewViewSet)

urlpatterns = [
    # The router automatically generates the following URL patterns:
    # Routes:
    # - GET /routes/ (View All / List)
    # - POST /routes/ (Add / Create)
    # - GET /routes/{id}/ (View One / Retrieve)
    # - PUT/PATCH /routes/{id}/ (Update)
    # - DELETE /routes/{id}/ (Delete)
    #
    # Buses:
    # - GET /buses/ ...
    #
    # Schedules:
    # - GET /schedules/ ...
    #
    # Reviews:
    # - GET /reviews/ ...
    path('', include(router.urls)),
]
