from django.db import models
from django.contrib.auth.models import AbstractUser
from django.db.models.signals import post_save
from django.dispatch import receiver
import random

class User(AbstractUser):
    ROLE_CHOICES = (
        ('PASSENGER', 'Passenger'),
        ('ADMIN', 'Admin'),
        ('CONDUCTOR', 'Conductor'), # Added easy future extensibility
    )

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='PASSENGER'
    )

    phone_number = models.CharField(
        max_length=15,
        unique=True,  # Crucial for a real system
        null=True,
        blank=True
    )

    profile_picture = models.ImageField(upload_to='profile_pics/', blank=True, null=True)

    def __str__(self):
        return f"{self.username} ({self.role})"


class BankAccount(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='bank_account')
    account_number = models.CharField(max_length=20, unique=True)
    balance = models.DecimalField(max_digits=12, decimal_places=2, default=10000.00)

    def __str__(self):
        return f"{self.user.username}'s Account - ₹{self.balance}"


@receiver(post_save, sender=User)
def create_bank_account(sender, instance, created, **kwargs):
    if created:
        # Generate a random 12-digit account number
        acc_num = "".join([str(random.randint(0, 9)) for _ in range(12)])
        BankAccount.objects.create(user=instance, account_number=acc_num)
