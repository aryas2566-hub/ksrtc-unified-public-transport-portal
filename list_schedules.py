import os
import django
import sys

# Add the project directory to sys.path
sys.path.append('c:\\Users\\aryas\\OneDrive\\Desktop\\Final_project\\ksrtc_portal')

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ksrtc_portal.settings')
django.setup()

from routes.models import Schedule
from django.utils import timezone

now = timezone.localtime(timezone.now())
print(f"Current Time: {now}")

schedules = Schedule.objects.all()
print(f"Total Schedules: {len(schedules)}")
for s in schedules:
    print(f"ID: {s.id}, Route: {s.route.source} -> {s.route.destination}, Date: {s.travel_date}, Time: {s.departure_time}")
