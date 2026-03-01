from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import StudentConcession
from .serializers import StudentConcessionSerializer

class ConcessionViewSet(viewsets.ModelViewSet):
    """
    ViewSet for handling student concessions.
    """
    serializer_class = StudentConcessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Users see their own applications, Staff see all
        if self.request.user.is_staff:
            return StudentConcession.objects.all()
        return StudentConcession.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # Calculate amount based on validity (e.g., 100 per month)
        validity = serializer.validated_data.get('validity_months', 3)
        amount = validity * 100 
        
        # Check if upfront payment was done
        payment_done = self.request.data.get('payment_done') == 'true'
        payment_status = 'COMPLETED' if payment_done else 'PENDING'
        
        serializer.save(user=self.request.user, amount=amount, payment_status=payment_status)

    def perform_update(self, serializer):
        # Check if upfront payment was done during edit (e.g. for rejected renewal)
        payment_done = self.request.data.get('payment_done') == 'true'
        
        if payment_done:
            serializer.save(status='PENDING', rejection_reason=None, payment_status='COMPLETED')
        else:
            # Reset status to PENDING and clear rejection_reason when user edits
            serializer.save(status='PENDING', rejection_reason=None)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def approve(self, request, pk=None):
        concession = self.get_object()
        concession.status = 'APPROVED'
        concession.save()
        return Response({'status': 'concession approved'})

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def reject(self, request, pk=None):
        concession = self.get_object()
        concession.status = 'REJECTED'
        concession.save()
        return Response({'status': 'concession rejected'})

    @action(detail=True, methods=['post'])
    def pay(self, request, pk=None):
        concession = self.get_object()
        # Simulate payment success
        concession.payment_status = 'COMPLETED'
        concession.save()
        return Response({'status': 'payment successful'})
