import os
import django
from datetime import datetime
from django.utils import timezone
from django.test import RequestFactory
from django.contrib.auth import get_user_model

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ksrtc_portal.settings')
django.setup()

from routes.views import ScheduleViewSet
from routes.models import Schedule

def test_search_view():
    factory = RequestFactory()
    view = ScheduleViewSet.as_view({'get': 'search'})
    User = get_user_model()
    user = User.objects.first()

    params = {'from': 'Thiruvanathapuram', 'to': 'Kochi', 'date': date.today().isoformat()}
    # We need to pass the params in the URL or via request.GET
    request = factory.get('/api/schedules/search/', params)
    request.user = user

    print(f"Testing Search with: {params}")
    try:
        response = view(request)
        print(f"Response Status: {response.status_code}")
        print(f"Response Data: {response.data}")
    except Exception as e:
        print(f"CRASHED: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    from datetime import date
    test_search_view()
