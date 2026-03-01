from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Complaint
from .serializers import ComplaintSerializer
from cards.models import TravelCard

class ComplaintViewSet(viewsets.ModelViewSet):
    queryset = Complaint.objects.all().order_by('-created_at')
    serializer_class = ComplaintSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.IsAuthenticated()]
        return [permissions.IsAdminUser()]

    def perform_create(self, serializer):
        from routes.models import BusReview
        
        instance = None
        if self.request.user.is_authenticated:
            instance = serializer.save(user=self.request.user)
        else:
            instance = serializer.save()
            
        # If it's a review, sync it to the BusReview model used by the booking engine
        if instance.category == 'REVIEW' and instance.bus:
            BusReview.objects.create(
                bus=instance.bus,
                user=instance.user, # Might be None for Guest, but usually reviews need users
                rating=instance.rating,
                review=instance.description
            )

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def block_card(self, request, pk=None):
        complaint = self.get_object()
        if complaint.category != 'LOST_CARD':
            return Response({'error': 'Not a lost card report'}, status=status.HTTP_400_BAD_REQUEST)
        
        if not complaint.card_number:
            return Response({'error': 'No card number provided in complaint'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            card = TravelCard.objects.get(card_number=complaint.card_number)
            card.is_active = False
            card.save()
            
            complaint.status = 'BLOCKED'
            complaint.save()
            
            return Response({'status': 'Card blocked successfully'})
        except TravelCard.DoesNotExist:
            return Response({'error': 'Card not found'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def resolve(self, request, pk=None):
        complaint = self.get_object()
        complaint.status = 'RESOLVED'
        complaint.save()
        return Response({'status': 'Complaint marked as resolved'})
