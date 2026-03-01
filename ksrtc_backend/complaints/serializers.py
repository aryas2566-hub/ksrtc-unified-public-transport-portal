from rest_framework import serializers
from .models import Complaint
from routes.models import Bus

class ComplaintSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source='user.email', read_only=True)
    user_name = serializers.SerializerMethodField()
    bus_number = serializers.CharField(source='bus.bus_number', read_only=True)

    def get_user_name(self, obj):
        if obj.user:
            return obj.user.get_full_name() or obj.user.username
        return "Guest"

    class Meta:
        model = Complaint
        fields = '__all__'
