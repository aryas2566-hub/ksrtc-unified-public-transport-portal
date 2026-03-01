from django.db import models
from users.models import User

class TravelCard(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    card_number = models.CharField(max_length=20, unique=True)
    balance = models.DecimalField(max_digits=7, decimal_places=2, default=0.00)
    
    # Profile Details
    full_name = models.CharField(max_length=100, null=True, blank=True)
    phone_number = models.CharField(max_length=15, null=True, blank=True)
    email = models.EmailField(null=True, blank=True)
    depot = models.CharField(max_length=100, null=True, blank=True)
    
    is_active = models.BooleanField(default=True)
    reward_points = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.card_number} - {self.full_name or self.user.username}"

