from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from django.test import TestCase
from users.models import User
from routes.models import Route, Bus, Schedule
from booking.models import Booking
import datetime

class BookingTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username='passenger', password='password', role='PASSENGER')
        self.client.force_authenticate(user=self.user)
        
        # Setup Route, Bus, Schedule
        self.route = Route.objects.create(route_number='R1', source='A', destination='B', distance_km=100)
        self.bus = Bus.objects.create(bus_number='KL-01', bus_type='AC', total_seats=40)
        self.schedule = Schedule.objects.create(
            route=self.route, 
            bus=self.bus,
            travel_date=datetime.date.today(),
            departure_time='10:00',
            arrival_time='12:00',
            fare=500.00
        )

    def test_create_booking(self):
        # 1. Successful Booking
        data = {'schedule': self.schedule.id, 'seat_number': 5}
        response = self.client.post('/api/booking/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Booking.objects.count(), 1)
        booking = Booking.objects.first()
        self.assertEqual(booking.total_amount, 500.00) # Check auto-fare

        # 2. Prevent Double Booking
        response = self.client.post('/api/booking/', data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('This seat is already booked', str(response.data))

    def test_cancel_booking(self):
        booking = Booking.objects.create(
            user=self.user, 
            schedule=self.schedule, 
            seat_number=10, 
            total_amount=500.00
        )
        response = self.client.post(f'/api/booking/{booking.id}/cancel/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        booking.refresh_from_db()
        self.assertEqual(booking.status, 'CANCELLED')
