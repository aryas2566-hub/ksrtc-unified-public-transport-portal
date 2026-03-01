import os
import django
import sys

sys.path.append('c:\\Users\\aryas\\OneDrive\\Desktop\\Final_project\\ksrtc_portal')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ksrtc_portal.settings')
django.setup()

from routes.models import Schedule
from django.utils import timezone

now = timezone.localtime(timezone.now())
print(f"Server Local Time: {now}")

schedules = Schedule.objects.all().order_by('-id')
print(f"Total Schedules: {len(schedules)}")
for s in schedules:
    print(f"ID: {s.id} | Route: '{s.route.source}' -> '{s.route.destination}' | Date: {s.travel_date} | Time: {s.departure_time}")
