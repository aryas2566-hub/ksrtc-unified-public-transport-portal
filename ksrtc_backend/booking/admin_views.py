from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from users.permissions import IsAdminUser
from booking.models import Booking
from booking.serializers import BookingSerializer
from django.db.models import Count, Sum, Q
from datetime import datetime, timedelta

class AdminBookingViewSet(viewsets.ModelViewSet):
    """
    Admin viewset for managing all bookings.
    """
    permission_classes = [IsAuthenticated, IsAdminUser]
    queryset = Booking.objects.all().select_related('user', 'schedule__route', 'schedule__bus').order_by('-booking_date')
    serializer_class = BookingSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by status
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Filter by date range
        start_date = self.request.query_params.get('start_date', None)
        end_date = self.request.query_params.get('end_date', None)
        if start_date:
            queryset = queryset.filter(booking_date__gte=start_date)
        if end_date:
            queryset = queryset.filter(booking_date__lte=end_date)
        
        # Search by passenger name
        passenger_name = self.request.query_params.get('passenger_name', None)
        if passenger_name:
            queryset = queryset.filter(passenger_name__icontains=passenger_name)
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """
        Get booking statistics for admin dashboard.
        """
        today = datetime.now().date()
        week_ago = today - timedelta(days=7)
        month_ago = today - timedelta(days=30)
        
        stats = {
            'total_bookings': Booking.objects.count(),
            'today_bookings': Booking.objects.filter(booking_date__date=today).count(),
            'week_bookings': Booking.objects.filter(booking_date__date__gte=week_ago).count(),
            'month_bookings': Booking.objects.filter(booking_date__date__gte=month_ago).count(),
            'active_bookings': Booking.objects.filter(status='BOOKED').count(),
            'cancelled_bookings': Booking.objects.filter(status='CANCELLED').count(),
            'total_revenue': Booking.objects.filter(status='BOOKED').aggregate(Sum('total_amount'))['total_amount__sum'] or 0,
            'status_breakdown': list(Booking.objects.values('status').annotate(count=Count('id')))
        }
        
        return Response(stats)
    
    @action(detail=True, methods=['post'])
    def cancel_booking(self, request, pk=None):
        """
        Admin can cancel any booking.
        """
        booking = self.get_object()
        if booking.status == 'CANCELLED':
            return Response({'error': 'Booking is already cancelled'}, status=status.HTTP_400_BAD_REQUEST)
        
        booking.status = 'CANCELLED'
        booking.save()
        
        return Response({'message': 'Booking cancelled successfully'}, status=status.HTTP_200_OK)
