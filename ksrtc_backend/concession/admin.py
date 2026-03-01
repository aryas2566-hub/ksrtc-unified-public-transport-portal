from django.contrib import admin
from .models import StudentConcession

@admin.register(StudentConcession)
class StudentConcessionAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'institution_name', 'depot_name', 'status', 'payment_status', 'applied_at')
    list_filter = ('status', 'payment_status', 'validity_months')
    search_fields = ('user__username', 'full_name', 'institution_name')
    actions = ['approve_concession', 'reject_concession']

    @admin.action(description='Approve selected concessions')
    def approve_concession(self, request, queryset):
        queryset.update(status='APPROVED')

    @admin.action(description='Reject selected concessions')
    def reject_concession(self, request, queryset):
        queryset.update(status='REJECTED')
