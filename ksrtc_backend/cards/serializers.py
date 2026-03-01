from rest_framework import serializers
from .models import TravelCard
class TravelCardSerializer(serializers.ModelSerializer):
    class Meta:
        model = TravelCard
        fields = '__all__'
        read_only_fields = ['user', 'card_number', 'balance', 'reward_points', 'created_at']
