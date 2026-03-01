from rest_framework import serializers
from .models import StudentConcession
class StudentConcessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentConcession
        fields = '__all__'
        read_only_fields = ['user', 'status', 'applied_at', 'amount', 'payment_status']

    def validate_age(self, value):
        if value is not None and value > 25:
            raise serializers.ValidationError("Only students under 25 years old are eligible for concession.")
        if value is None:
            raise serializers.ValidationError("Age is required.")
        return value
