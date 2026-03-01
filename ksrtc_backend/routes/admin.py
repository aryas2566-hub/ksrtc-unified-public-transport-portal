from django.contrib import admin
from .models import Route, Bus, Schedule, BusReview

@admin.register(Route)
class RouteAdmin(admin.ModelAdmin):
    list_display = ('route_number', 'source', 'destination', 'distance_km')
    search_fields = ('route_number', 'source', 'destination')

@admin.register(Bus)
class BusAdmin(admin.ModelAdmin):
    list_display = ('bus_number', 'bus_type', 'total_seats')
    list_filter = ('bus_type',)

@admin.register(Schedule)
class ScheduleAdmin(admin.ModelAdmin):
    list_display = ('route', 'bus', 'travel_date', 'departure_time', 'arrival_time', 'fare')
    list_filter = ('travel_date', 'route')
    date_hierarchy = 'travel_date'

@admin.register(BusReview)
class BusReviewAdmin(admin.ModelAdmin):
    list_display = ('bus', 'user', 'rating', 'created_at')
    list_filter = ('rating',)
