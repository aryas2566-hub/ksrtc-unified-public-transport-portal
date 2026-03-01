from datetime import datetime
from rest_framework import viewsets, filters, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import models
from django_filters.rest_framework import DjangoFilterBackend
from users.permissions import IsAdminUser
from .models import Route, Bus, Schedule, BusReview
from .serializers import (
    RouteSerializer, BusSerializer, ScheduleSerializer, BusReviewSerializer
)

class RouteViewSet(viewsets.ModelViewSet):
    queryset = Route.objects.all()
    serializer_class = RouteSerializer
    
    def get_permissions(self):
        if self.action in ['destroy', 'update', 'partial_update', 'create']:
            return [permissions.IsAuthenticated(), IsAdminUser()]
        return [permissions.IsAuthenticatedOrReadOnly()]

class BusViewSet(viewsets.ModelViewSet):
    queryset = Bus.objects.all()
    serializer_class = BusSerializer
    
    def get_permissions(self):
        if self.action in ['destroy', 'update', 'partial_update', 'create']:
            return [permissions.IsAuthenticated(), IsAdminUser()]
        return [permissions.IsAuthenticatedOrReadOnly()]

    @action(detail=True, methods=['get'])
    def reviews(self, request, pk=None):
        bus = self.get_object()
        reviews = bus.reviews.all()
        serializer = BusReviewSerializer(reviews, many=True)
        return Response(serializer.data)

class ScheduleViewSet(viewsets.ModelViewSet):
    queryset = Schedule.objects.all()
    serializer_class = ScheduleSerializer
    
    def get_permissions(self):
        if self.action in ['destroy', 'update', 'partial_update', 'create']:
            return [permissions.IsAuthenticated(), IsAdminUser()]
        return [permissions.IsAuthenticatedOrReadOnly()]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['route__source', 'route__destination', 'travel_date']
    ordering_fields = ['travel_date', 'fare']

    @action(detail=False, methods=['get'])
    def search(self, request):
        from_city = request.query_params.get('from')
        to_city = request.query_params.get('to')
        date_str = request.query_params.get('date')

        if not (from_city and to_city and date_str):
            return Response({"error": "Missing parameters"}, status=400)

        def clean_name(name):
            if not name: return ""
            return name.strip().lower().replace(' ', '')

        def normalize_city(city):
            cn = clean_name(city)
            mapping = {
                'tvm': 'thiruvananthapuram',
                'trivandrum': 'thiruvananthapuram',
                'trivandram': 'thiruvananthapuram',
                'thiruvanathapuram': 'thiruvananthapuram',
                'thiruvananthapuram': 'thiruvananthapuram',
                'ekm': 'kochi',
                'ernakulam': 'kochi',
                'kochi': 'kochi',
                'clt': 'kozhikode',
                'calicut': 'kozhikode',
                'kozhikode': 'kozhikode',
                'tcr': 'thrissur',
                'trichur': 'thrissur',
                'thrissur': 'thrissur',
                'alp': 'alappuzha',
                'alleppey': 'alappuzha',
                'alappuzha': 'alappuzha',
                'pkd': 'palakkad',
                'palghat': 'palakkad',
                'palakkad': 'palakkad',
                'pvl': 'punalur',
                'punalur': 'punalur',
                'ktm': 'kottayam',
                'kottayam': 'kottayam',
                'knr': 'kannur',
                'kannur': 'kannur',
            }
            return mapping.get(cn, cn)

        from_city_norm = normalize_city(from_city)
        to_city_norm = normalize_city(to_city)

        from django.utils import timezone
        try:
            search_date = datetime.strptime(date_str, '%Y-%m-%d').date()
            now = timezone.localtime(timezone.now())
            today = now.date()
            current_time = now.time()
        except Exception as e:
            return Response({"error": f"Invalid date: {e}"}, status=400)

        # Get all schedules for the date first
        schedules = Schedule.objects.filter(travel_date=search_date).select_related('route', 'bus')
        
        matches = []
        for s in schedules:
            db_from = clean_name(s.route.source)
            db_to = clean_name(s.route.destination)
            
            db_from_norm = normalize_city(db_from)
            db_to_norm = normalize_city(db_to)
            
            # Check if user input matches (directly or normalized)
            from_match = (from_city_norm == db_from_norm) or (from_city_norm in db_from) or (db_from_norm in from_city_norm)
            to_match = (to_city_norm == db_to_norm) or (to_city_norm in db_to) or (db_to_norm in to_city_norm)
            
            if from_match and to_match:
                matches.append(s)
        
        # Log search details
        try:
            with open('search_debug.log', 'a') as f:
                f.write(f"[{timezone.now()}] SEARCH: {from_city} -> {to_city} ({date_str})\n")
                f.write(f"  Normalized: {from_city_norm} -> {to_city_norm}\n")
                f.write(f"  Found {len(matches)} matches (from {schedules.count()} total for date)\n")
        except: pass

        serializer = self.get_serializer(matches, many=True)
        return Response(serializer.data)

class BusReviewViewSet(viewsets.ModelViewSet):
    queryset = BusReview.objects.all()
    serializer_class = BusReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
