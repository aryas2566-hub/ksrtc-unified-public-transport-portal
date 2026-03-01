

from django.db import models
from users.models import User
from routes.models import Schedule

class Booking(models.Model):
    STATUS_CHOICES = (
        ('BOOKED', 'Booked'),
        ('CANCELLED', 'Cancelled'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    passenger_phone = models.CharField(max_length=15)
    passenger_email = models.EmailField()
    schedule = models.ForeignKey(Schedule, on_delete=models.CASCADE)
    booking_date = models.DateTimeField(auto_now_add=True)
    total_amount = models.DecimalField(max_digits=7, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='BOOKED')

    def __str__(self):
        return f"Booking {self.id} - {self.user.username}"

class Passenger(models.Model):
    GENDER_CHOICES = [('Male', 'Male'), ('Female', 'Female'), ('Other', 'Other')]
    
    booking = models.ForeignKey(Booking, related_name='passengers', on_delete=models.CASCADE)
    name = models.CharField(max_length=200)
    age = models.PositiveIntegerField()
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES)
    seat_number = models.PositiveIntegerField()

    def __str__(self):
        return f"{self.name} (Seat {self.seat_number})"

class SeatLock(models.Model):
    schedule = models.ForeignKey(Schedule, on_delete=models.CASCADE)
    seat_number = models.PositiveIntegerField()
    session_id = models.CharField(max_length=100)
    locked_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()

    class Meta:
        unique_together = ('schedule', 'seat_number')

    def __str__(self):
        return f"Lock: {self.schedule} - Seat {self.seat_number} ({self.session_id})"


