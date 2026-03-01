from django.contrib import admin
from .models import TravelCard

@admin.register(TravelCard)
class TravelCardAdmin(admin.ModelAdmin):
    list_display = ('card_number', 'user', 'balance', 'reward_points', 'is_active', 'created_at')
    list_search = ('card_number', 'user__username')
    list_filter = ('is_active',)
