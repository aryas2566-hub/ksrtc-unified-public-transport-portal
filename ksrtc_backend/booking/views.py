from decimal import Decimal
from datetime import datetime, timedelta
from django.utils import timezone
from rest_framework import viewsets, permissions, serializers, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Booking, SeatLock, Passenger
from .serializers import BookingSerializer, SeatLockSerializer
from cards.models import TravelCard
from food.models import FoodItem, FoodOrder

class SeatLockViewSet(viewsets.ViewSet):
    permission_classes = [permissions.AllowAny]

    @action(detail=False, methods=['get'])
    def status(self, request):
        schedule_id = request.query_params.get('scheduleId')
        if not schedule_id:
            return Response({'error': 'scheduleId is required'}, status=400)
        
        
        SeatLock.objects.filter(expires_at__lt=timezone.now()).delete()
        
        booked_seats = Passenger.objects.filter(
            booking__schedule_id=schedule_id, 
            booking__status='BOOKED'
        ).values_list('seat_number', flat=True)

        locked_seats = SeatLock.objects.filter(
            schedule_id=schedule_id,
            expires_at__gt=timezone.now()
        ).values('seat_number', 'session_id')

        return Response({
            'booked': list(booked_seats),
            'locked': list(locked_seats)
        })

    @action(detail=False, methods=['post'])
    def lock(self, request):
        schedule_id = request.data.get('scheduleId')
        seat_number = request.data.get('seatNumber')
        session_id = request.data.get('sessionId')

        if not all([schedule_id, seat_number, session_id]):
            return Response({'error': 'Missing required fields'}, status=400)

    
        SeatLock.objects.filter(expires_at__lt=timezone.now()).delete()

        # Check if already booked
        if Passenger.objects.filter(booking__schedule_id=schedule_id, seat_number=seat_number, booking__status='BOOKED').exists():
            return Response({'error': 'Seat already booked'}, status=400)

        # Check if locked by someone else
        existing_lock = SeatLock.objects.filter(schedule_id=schedule_id, seat_number=seat_number).first()
        if existing_lock and existing_lock.session_id != session_id:
            return Response({'error': 'Seat is currently selected by another user'}, status=400)

        # Create/Update lock
        expires_at = timezone.now() + timedelta(minutes=10)
        SeatLock.objects.update_or_create(
            schedule_id=schedule_id,
            seat_number=seat_number,
            defaults={'session_id': session_id, 'expires_at': expires_at}
        )
        return Response({'status': 'locked', 'expires_at': expires_at})

    @action(detail=False, methods=['post'])
    def unlock(self, request):
        schedule_id = request.data.get('scheduleId')
        seat_number = request.data.get('seatNumber')
        session_id = request.data.get('sessionId')

        SeatLock.objects.filter(
            schedule_id=schedule_id, 
            seat_number=seat_number, 
            session_id=session_id
        ).delete()
        
        return Response({'status': 'unlocked'})

class BookingViewSet(viewsets.ModelViewSet):
    """
    ViewSet for viewing and editing booking instances.
    """
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Users see only their own bookings, Admins see all
        if self.request.user.is_staff:
            return Booking.objects.all()
        return Booking.objects.filter(user=self.request.user)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            # Log validation errors
            import json
            try:
                with open('booking_validation_errors.log', 'w') as f:
                    f.write(f"Timestamp: {datetime.now()}\n")
                    f.write("Validation Errors:\n")
                    f.write(json.dumps(serializer.errors, indent=4, default=str))
                    f.write("\n\nRequest Data:\n")
                    f.write(json.dumps(request.data, indent=4, default=str))
            except Exception as e:
                print(f"Failed to write log: {e}")
            
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def perform_create(self, serializer):
        try:
            # 1. Get extra data from validated_data
            data = serializer.validated_data
            use_points = data.get('use_points', False)
            passengers_data = data.get('passengers', [])
            food_orders_data = data.get('food_orders', [])
            schedule = data.get('schedule')
            
            # Remove them from data so serializer.save() doesn't complain if they aren't in model
            if 'use_points' in data:
                del data['use_points']
            if 'passengers' in data:
                del data['passengers']
            if 'food_orders' in data:
                del data['food_orders']

            device_id = self.request.headers.get('X-Device-ID')

            if schedule == None:
                raise serializers.ValidationError({"detail": "Schedule is required."})

            # 2. Check Availability & Locks
            seat_numbers = []
            for p in passengers_data:
                seat_numbers.append(p['seat_number'])
            
            # Cleanup expired first
            now = timezone.now()
            SeatLock.objects.filter(expires_at__lt=now).delete()

            # Check Bookings
            already_booked = Passenger.objects.filter(
                booking__schedule=schedule, 
                seat_number__in=seat_numbers, 
                booking__status='BOOKED'
            ).exists()
            
            if already_booked:
                raise serializers.ValidationError({"detail": "One or more selected seats are already booked."})
                
            # Check Locks
            if device_id:
                # If locked by someone else
                locks = SeatLock.objects.filter(schedule=schedule, seat_number__in=seat_numbers)
                locked_by_others = False
                for lock in locks:
                    if lock.session_id != device_id:
                        locked_by_others = True
                        break
                
                if locked_by_others:
                    raise serializers.ValidationError({"detail": "One or more seats are currently held by another user."})
            else:
                # If no device ID provided, fail if ANY lock exists
                any_lock = SeatLock.objects.filter(schedule=schedule, seat_number__in=seat_numbers).exists()
                if any_lock:
                     raise serializers.ValidationError({"detail": "One or more seats are currently held by another user."})


            # 3. Calculate Final Amount
            fare_val = schedule.fare
            base_total = Decimal(str(fare_val)) * len(passengers_data)
            
            # Add Food Cost
            food_total = Decimal('0.00')
            for food_data in food_orders_data:
                item = food_data.get('food_item')
                qty = food_data.get('quantity', 1)
                if item:
                    price = item.price
                    food_total = food_total + (price * qty)

            service_fee = Decimal('20.00')
            total_amount = base_total + service_fee + food_total

            # 4. Handle Loyalty
            card = TravelCard.objects.filter(user=self.request.user).first()
            if card != None:
                if use_points == True:
                    if card.reward_points > 0:
                        points_value = Decimal(str(card.reward_points)) / Decimal('10')
                        if total_amount < points_value:
                            discount = total_amount
                        else:
                            discount = points_value
                        
                        total_amount = total_amount - discount
                        card.reward_points = card.reward_points - int(discount * 10)
                
                # Award points (1 point per ₹10 spent)
                extra_points = int(total_amount / 10)
                card.reward_points = card.reward_points + extra_points

            # 5. Save Booking
            booking = serializer.save(user=self.request.user, total_amount=total_amount)
            
            # 6. Save Passengers
            for p_data in passengers_data:
                Passenger.objects.create(
                    booking=booking,
                    name=p_data.get('name'),
                    age=p_data.get('age'),
                    gender=p_data.get('gender'),
                    seat_number=p_data.get('seat_number')
                )

            # 7. Save Food Orders
            for f_data in food_orders_data:
                FoodOrder.objects.create(
                    booking=booking,
                    food_item=f_data.get('food_item'),
                    quantity=f_data.get('quantity')
                )

            # 8. Save Card if available
            if card != None:
                card.save()
                    
            # 9. Clear Locks for these seats
            if device_id:
                 SeatLock.objects.filter(schedule=schedule, seat_number__in=seat_numbers, session_id=device_id).delete()
        except Exception as e:
            # Simple error log
            f = open('last_booking_error.txt', 'w')
            f.write(str(e))
            f.close()
            raise e


    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        booking = self.get_object()
        if booking.status == 'CANCELLED':
            return Response({'status': 'already cancelled'}, status=400)
            
        booking.status = 'CANCELLED'
        booking.save()
        return Response({'status': 'booking cancelled'})
