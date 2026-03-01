from django.db import models
from django.conf import settings

class Route(models.Model):
    route_number = models.CharField(max_length=20, unique=True)
    source = models.CharField(max_length=100)
    destination = models.CharField(max_length=100)
    distance_km = models.DecimalField(max_digits=6, decimal_places=2)

    def __str__(self):
        return f"{self.route_number} ({self.source} - {self.destination})"

class Bus(models.Model):
    BUS_TYPE_CHOICES = (
        ('AC', 'AC'),
        ('NON_AC', 'Non AC'),
        ('VOLVO', 'Volvo'),
    )

    bus_number = models.CharField(max_length=20, unique=True)
    bus_type = models.CharField(max_length=20, choices=BUS_TYPE_CHOICES)
    total_seats = models.PositiveIntegerField()

    class Meta:
        verbose_name_plural = "Buses"

    def __str__(self):
        return self.bus_number

class Schedule(models.Model):
    route = models.ForeignKey(Route, on_delete=models.CASCADE)
    bus = models.ForeignKey(Bus, on_delete=models.CASCADE)
    travel_date = models.DateField()
    departure_time = models.TimeField()
    arrival_time = models.TimeField()
    fare = models.DecimalField(max_digits=7, decimal_places=2)

    def __str__(self):
        return f"{self.route} - {self.travel_date}"




class BusReview(models.Model):
    bus = models.ForeignKey(
        Bus,
        on_delete=models.CASCADE,
        related_name='reviews'
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    rating = models.PositiveSmallIntegerField(
        choices=[(i, i) for i in range(1, 6)]
    )  # 1–5
    review = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.bus.bus_number} - {self.rating}"
