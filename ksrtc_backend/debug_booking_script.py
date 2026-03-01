
import os
import django
from django.conf import settings
from rest_framework.request import Request
from django.test import RequestFactory
from decimal import Decimal
from django.utils import timezone

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ksrtc_portal.settings')
django.setup()

from users.models import User
from routes.models import Schedule
from booking.models import Passenger, Booking, SeatLock
from booking.serializers import BookingSerializer

def debug_booking():
    print("--- Starting Revised Booking Debug ---")

    # 1. Get Test Data
    try:
        user = User.objects.first()
        schedule = Schedule.objects.first()
        if not user or not schedule:
            print("ERROR: Missing test data.")
            return
        
        print(f"User: {user.username} (ID: {user.id})")
        print(f"Schedule: {schedule.id}")
    except Exception as e:
        print(f"Error fetching data: {e}")
        return

    # 2. Mock Payload 
    payload = {
        "schedule": schedule.id,
        "passenger_phone": "1234567890",
        "passenger_email": "test@example.com",
        "passengers": [
            {
                "name": "Debug Passenger",
                "age": 25,
                "gender": "Male",
                "seat_number": 5
            }
        ],
        "food_orders": [],
        "use_points": False
    }

    print("\nPayload:", payload)

    # 3. Serialize
    factory = RequestFactory()
    django_request = factory.post('/api/booking/')
    django_request.user = user
    # Add header for device ID logic
    django_request.headers = {'X-Device-ID': 'debug_device_123'}

    request = Request(django_request)
    serializer = BookingSerializer(data=payload, context={'request': request})

    if serializer.is_valid():
        print("\nSerializer is VALID.")
        
        # 4. Simulate ViewSet.perform_create logic EXACTLY
        try:
            # COPY OF VIEWSET LOGIC
            use_points = serializer.validated_data.pop('use_points', False)
            passengers_data = serializer.validated_data.pop('passengers', [])
            food_orders_data = serializer.validated_data.pop('food_orders', [])
            
            schedule_obj = serializer.validated_data.get('schedule')
            device_id = 'debug_device_123'

            if not schedule_obj:
                 raise Exception("Schedule required")

            seat_numbers = [p['seat_number'] for p in passengers_data]

            # Cleanup expired locks
            SeatLock.objects.filter(expires_at__lt=timezone.now()).delete()

            # Check locks
            if SeatLock.objects.filter(schedule=schedule_obj, seat_number__in=seat_numbers).exclude(session_id=device_id).exists():
                 raise Exception("Seats locked by others")

            # Calculate Amount
            fare_val = getattr(schedule_obj, 'fare', 0)
            base_total = Decimal(str(fare_val)) * len(passengers_data)
            total_amount = base_total + Decimal('20.00') # + food cost (0)

            # Save Booking
            booking = serializer.save(user=user, total_amount=total_amount)
            print(f"\nBooking SAVED: ID {booking.id}")

            # Save Passengers
            for p_data in passengers_data:
                Passenger.objects.create(booking=booking, **p_data)
            print("Passengers SAVED.")

            print("\nSUCCESS: Booking Flow works with this payload.")
            
        except Exception as e:
            print(f"\nLOGIC FAILED: {e}")
            import traceback
            traceback.print_exc()

    else:
        print("\nVALIDATION ERROR:")
        print(serializer.errors)

if __name__ == "__main__":
    debug_booking()
