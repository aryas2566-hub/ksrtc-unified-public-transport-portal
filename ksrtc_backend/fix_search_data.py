import os
import django
from datetime import date, timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ksrtc_portal.settings')
django.setup()

from routes.models import Route, Schedule, Bus

def fix_data():
    print("--- Fixing Route Names ---")
    # Fix the extra 'a' in Thiruvanaanthapuram
    misspelled = Route.objects.filter(source__icontains="Thiruvanaanthapuram")
    for r in misspelled:
        print(f"Fixing spelling for route: {r.source}")
        r.source = "Thiruvananthapuram"
        r.save()
    
    # Standardize Trivandrum/trivandrum to Thiruvananthapuram for consistency
    triv_routes = Route.objects.filter(source__iexact="Trivandrum") | Route.objects.filter(source__iexact="trivandrum")
    for r in triv_routes:
        print(f"Standardizing: {r.source} -> Thiruvananthapuram")
        r.source = "Thiruvananthapuram"
        r.save()

    print("\n--- Adding Schedules for Today and Tomorrow ---")
    today = date.today()
    tomorrow = today + timedelta(days=1)
    
    # Get a route and a bus for testing
    route = Route.objects.filter(source__icontains="Thiruvananthapuram", destination__icontains="Kochi").first()
    bus = Bus.objects.first()

    if route and bus:
        # Check if schedule already exists for today
        if not Schedule.objects.filter(route=route, travel_date=today).exists():
            Schedule.objects.create(
                route=route,
                bus=bus,
                travel_date=today,
                departure_time="14:00:00",
                arrival_time="18:00:00",
                fare=350.00
            )
            print(f"Created schedule for TODAY: {route.source} -> {route.destination}")
        
        if not Schedule.objects.filter(route=route, travel_date=tomorrow).exists():
            Schedule.objects.create(
                route=route,
                bus=bus,
                travel_date=tomorrow,
                departure_time="09:00:00",
                arrival_time="13:00:00",
                fare=350.00
            )
            print(f"Created schedule for TOMORROW: {route.source} -> {route.destination}")
    else:
        print("Could not find a valid Route (Thiruvananthapuram -> Kochi) or Bus to create test schedules.")

if __name__ == "__main__":
    fix_data()
