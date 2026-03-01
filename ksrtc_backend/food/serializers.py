from rest_framework import serializers
from .models import FoodItem, FoodOrder

class FoodItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = FoodItem
        fields = '__all__'

class FoodOrderSerializer(serializers.ModelSerializer):
    food_item_details = FoodItemSerializer(source='food_item', read_only=True)
    
    class Meta:
        model = FoodOrder
        fields = ['id', 'food_item', 'food_item_details', 'quantity']
