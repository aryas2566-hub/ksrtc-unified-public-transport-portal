from rest_framework import serializers
from django.db.models import Avg
from .models import Route, Bus, Schedule, BusReview

class RouteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Route
        fields = '__all__'

class BusSerializer(serializers.ModelSerializer):
    average_rating = serializers.SerializerMethodField()
    total_reviews = serializers.SerializerMethodField()

    class Meta:
        model = Bus
        fields = '__all__'

    def get_average_rating(self, obj):
        return obj.reviews.aggregate(
            avg=Avg('rating')
        )['avg'] or 0

    def get_total_reviews(self, obj):
        return obj.reviews.count()

class ScheduleSerializer(serializers.ModelSerializer):
    is_departed = serializers.SerializerMethodField()
    is_reached = serializers.SerializerMethodField()

    class Meta:
        model = Schedule
        fields = ['id', 'route', 'bus', 'travel_date', 'departure_time', 'arrival_time', 'fare', 'is_departed', 'is_reached']

    def get_is_departed(self, obj):
        from django.utils import timezone
        from datetime import datetime
        now = timezone.localtime(timezone.now())
        schedule_datetime = timezone.make_aware(datetime.combine(obj.travel_date, obj.departure_time))
        return schedule_datetime < now

    def get_is_reached(self, obj):
        from django.utils import timezone
        from datetime import datetime, timedelta
        now = timezone.localtime(timezone.now())
        arrival_datetime = timezone.make_aware(datetime.combine(obj.travel_date, obj.arrival_time))
        
        # If arrival time is <= departure time, it's likely arrival on the next day
        if obj.arrival_time <= obj.departure_time:
            arrival_datetime += timedelta(days=1)
            
        return arrival_datetime <= now

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation['route'] = RouteSerializer(instance.route).data
        representation['bus'] = BusSerializer(instance.bus).data
        return representation

class BusReviewSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = BusReview
        fields = ['id', 'rating', 'review', 'user', 'created_at']
