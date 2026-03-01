from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from users.permissions import IsAdminUser
from cards.models import TravelCard
from cards.serializers import TravelCardSerializer
from django.db.models import Count, Sum, Q
from datetime import datetime, timedelta

class AdminCardViewSet(viewsets.ModelViewSet):
    """
    Admin viewset for managing all travel cards.
    """
    permission_classes = [IsAuthenticated, IsAdminUser]
    queryset = TravelCard.objects.all().select_related('user').order_by('-created_at')
    serializer_class = TravelCardSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by status (is_active)
        status_filter = self.request.query_params.get('status', None)
        if status_filter == 'ACTIVE':
            queryset = queryset.filter(is_active=True)
        elif status_filter == 'BLOCKED':
            queryset = queryset.filter(is_active=False)
        
        # Search by card number
        card_number = self.request.query_params.get('card_number', None)
        if card_number:
            queryset = queryset.filter(card_number__icontains=card_number)
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """
        Get card statistics for admin dashboard.
        """
        stats = {
            'total_cards': TravelCard.objects.count(),
            'active_cards': TravelCard.objects.filter(is_active=True).count(),
            'blocked_cards': TravelCard.objects.filter(is_active=False).count(),
            'total_balance': TravelCard.objects.filter(is_active=True).aggregate(Sum('balance'))['balance__sum'] or 0,
        }
        
        return Response(stats)
    
    @action(detail=True, methods=['post'])
    def block(self, request, pk=None):
        """
        Admin can block a card.
        """
        card = self.get_object()
        if not card.is_active:
            return Response({'error': 'Card is already blocked'}, status=status.HTTP_400_BAD_REQUEST)
        
        card.is_active = False
        card.save()
        
        return Response({'message': 'Card blocked successfully'}, status=status.HTTP_200_OK)
    
    @action(detail=True, methods=['post'])
    def unblock(self, request, pk=None):
        """
        Admin can unblock a card.
        """
        card = self.get_object()
        if card.is_active:
            return Response({'error': 'Card is not blocked'}, status=status.HTTP_400_BAD_REQUEST)
        
        card.is_active = True
        card.save()
        
        return Response({'message': 'Card unblocked successfully'}, status=status.HTTP_200_OK)

