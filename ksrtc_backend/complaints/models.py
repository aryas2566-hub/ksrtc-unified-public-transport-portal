from django.db import models
from django.conf import settings
from routes.models import Bus

class Complaint(models.Model):
    CATEGORY_CHOICES = [
        ('GENERAL', 'General Complaint'),
        ('REVIEW', 'Bus Review & Rating'),
        ('LOST_CARD', 'Lost Card Report'),
        ('CONCESSION', 'Concession Issue'),
    ]
    
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('RESOLVED', 'Resolved'),
        ('BLOCKED', 'Card Blocked'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True
    )
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='GENERAL')
    subject = models.CharField(max_length=200)
    description = models.TextField()
    
    # Optional fields based on category
    bus = models.ForeignKey(Bus, on_delete=models.SET_NULL, null=True, blank=True, related_name='complaint_reviews')
    rating = models.PositiveSmallIntegerField(null=True, blank=True, choices=[(i, i) for i in range(1, 6)])
    card_number = models.CharField(max_length=20, null=True, blank=True)
    concession_id = models.IntegerField(null=True, blank=True)
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.category} - {self.subject} ({self.status})"
