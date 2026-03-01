
import os
import django

# Setup Django environment FIRST
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ksrtc_portal.settings')
django.setup()

from django.conf import settings
from rest_framework.test import APIClient
from users.models import User
from routes.models import Schedule

def check_schedules():
    print("--- Checking Schedule Visibility ---")
    
    # Authenticate as a user
    user = User.objects.first()
    if not user:
        print("No user found!")
        return
        
    client = APIClient()
    client.force_authenticate(user=user)
    
    print(f"Authenticated as: {user.username}")
    
    response = client.get('/api/schedules/')
    
    if response.status_code == 200:
        schedules = response.data
        print(f"Total Schedules Returned: {len(schedules)}")
        for s in schedules:
            route_info = s.get('route', {})
            source = route_info.get('source', 'Unknown')
            dest = route_info.get('destination', 'Unknown')
            print(f"ID: {s['id']}, Date: {s['travel_date']}, Route: {source} -> {dest}")
    else:
        print(f"Failed to fetch schedules. Status: {response.status_code}")
        print(response.data)

if __name__ == "__main__":
    check_schedules()
