from django.contrib import admin
from .models import Booking, Passenger

class PassengerInline(admin.TabularInline):
    model = Passenger
    extra = 0

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'passenger_phone', 'schedule', 'total_amount', 'status', 'booking_date')
    list_filter = ('status', 'booking_date', 'schedule')
    search_fields = ('user__username', 'passenger_phone', 'passenger_email')
    inlines = [PassengerInline]

@admin.register(Passenger)
class PassengerAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'booking', 'seat_number', 'age', 'gender')
    list_filter = ('gender',)
    search_fields = ('name', 'booking__id')
