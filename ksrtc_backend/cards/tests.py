from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from django.test import TestCase
from users.models import User
from cards.models import TravelCard

class TravelCardTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username='traveler', password='password', role='PASSENGER')
        self.client.force_authenticate(user=self.user)

    def test_create_card(self):
        response = self.client.post('/api/cards/')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(TravelCard.objects.filter(user=self.user).exists())

    def test_topup_card(self):
        # Create card first
        card = TravelCard.objects.create(user=self.user, card_number='1234567890123456')
        
        # Valid topup
        data = {'amount': 100}
        response = self.client.post(f'/api/cards/{card.id}/topup/', data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        card.refresh_from_db()
        self.assertEqual(card.balance, 100.0)

        # Invalid topup (negative)
        data = {'amount': -50}
        response = self.client.post(f'/api/cards/{card.id}/topup/', data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_block_card(self):
        card = TravelCard.objects.create(user=self.user, card_number='1234567890123456')
        response = self.client.post(f'/api/cards/{card.id}/block/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        card.refresh_from_db()
        self.assertFalse(card.is_active)
