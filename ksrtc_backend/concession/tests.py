from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from users.models import User
from concession.models import StudentConcession
from django.core.files.uploadedfile import SimpleUploadedFile
import datetime

class ConcessionTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username='student', password='password', role='STUDENT')
        self.admin = User.objects.create_user(username='admin', password='password', is_staff=True, role='ADMIN')
        
        # Authenticate as student
        self.client.force_authenticate(user=self.user)

    def test_concession_lifecycle(self):
        # 1. Apply for concession
        file = SimpleUploadedFile("file.txt", b"file_content", content_type="text/plain")
        data = {
            'institution_name': 'Test College',
            'valid_from': datetime.date.today(),
            'valid_to': datetime.date.today() + datetime.timedelta(days=30),
            'document': file
        }
        response = self.client.post('/api/concessions/', data, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        concession_id = response.data['id']
        
        # Verify initial status
        concession = StudentConcession.objects.get(id=concession_id)
        self.assertEqual(concession.status, 'PENDING')

        # 2. Admin approves
        self.client.force_authenticate(user=self.admin)
        response = self.client.post(f'/api/concessions/{concession_id}/approve/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        # Verify new status
        concession.refresh_from_db()
        self.assertEqual(concession.status, 'APPROVED')

        # 3. Admin rejects
        response = self.client.post(f'/api/concessions/{concession_id}/reject/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        concession.refresh_from_db()
        self.assertEqual(concession.status, 'REJECTED')
