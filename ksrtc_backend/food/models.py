from django.db import models
from booking.models import Booking

class FoodItem(models.Model):
    CATEGORY_CHOICES = [
        ('Breakfast', 'Breakfast'),
        ('Lunch', 'Lunch'),
        ('Snacks', 'Snacks'),
        ('Beverages', 'Beverages'),
    ]
    name = models.CharField(max_length=100)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='Snacks')
    description = models.TextField()
    price = models.DecimalField(max_digits=7, decimal_places=2)

    is_available = models.BooleanField(default=True)

    def __str__(self):
        return self.name

class FoodOrder(models.Model):
    booking = models.ForeignKey(Booking, related_name='food_orders', on_delete=models.CASCADE)
    food_item = models.ForeignKey(FoodItem, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)

    def __str__(self):
        return f"{self.quantity} x {self.food_item.name} for Booking {self.booking.id}"
