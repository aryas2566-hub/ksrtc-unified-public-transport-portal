from rest_framework import serializers
from .models import Booking, Passenger, SeatLock
from food.serializers import FoodOrderSerializer
from food.models import FoodOrder

from routes.serializers import ScheduleSerializer
from decimal import Decimal

class PassengerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Passenger
        fields = ['name', 'age', 'gender', 'seat_number']

class BookingSerializer(serializers.ModelSerializer):
    passengers = PassengerSerializer(many=True)
    food_orders = FoodOrderSerializer(many=True, required=False)
    use_points = serializers.BooleanField(write_only=True, required=False, default=False)

    total_amount = serializers.ReadOnlyField()

    class Meta:
        model = Booking
        fields = ['id', 'user', 'passenger_phone', 'passenger_email', 
                  'passengers', 'food_orders', 'schedule', 'booking_date', 
                  'total_amount', 'status', 'use_points']

        read_only_fields = ['user', 'booking_date', 'status', 'total_amount']

    def validate_passengers(self, value):
        if not value:
            raise serializers.ValidationError("At least one passenger is required.")
        return value

    def create(self, validated_data):
        food_orders = validated_data.pop('food_orders', [])
        booking = Booking.objects.create(**validated_data)
        for fo in food_orders:
            FoodOrder.objects.create(booking=booking, **fo)
        return booking

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        if instance.schedule:
            representation['schedule'] = ScheduleSerializer(instance.schedule).data
        return representation

class SeatLockSerializer(serializers.ModelSerializer):
    class Meta:
        model = SeatLock
        fields = ['schedule', 'seat_number', 'session_id', 'expires_at']
