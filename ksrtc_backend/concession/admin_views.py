from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from users.permissions import IsAdminUser
from concession.models import StudentConcession
from concession.serializers import StudentConcessionSerializer
from django.db.models import Count, Q
from datetime import datetime, timedelta

class AdminConcessionViewSet(viewsets.ModelViewSet):
    """
    Admin viewset for managing all concession applications.
    """
    permission_classes = [IsAuthenticated, IsAdminUser]
    queryset = StudentConcession.objects.all().select_related('user').order_by('-applied_at')
    serializer_class = StudentConcessionSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by status
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Search by student name
        student_name = self.request.query_params.get('student_name', None)
        if student_name:
            queryset = queryset.filter(full_name__icontains=student_name)
        
        # Search by institution
        institution = self.request.query_params.get('institution', None)
        if institution:
            queryset = queryset.filter(institution_name__icontains=institution)
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """
        Get concession statistics for admin dashboard.
        """
        stats = {
            'total_applications': StudentConcession.objects.count(),
            'pending_applications': StudentConcession.objects.filter(status='PENDING').count(),
            'approved_applications': StudentConcession.objects.filter(status='APPROVED').count(),
            'rejected_applications': StudentConcession.objects.filter(status='REJECTED').count(),
            'status_breakdown': list(StudentConcession.objects.values('status').annotate(count=Count('id'))),
            'payment_status_breakdown': list(StudentConcession.objects.filter(status='APPROVED').values('payment_status').annotate(count=Count('id')))
        }
        
        return Response(stats)
    
    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        """
        Admin can approve a concession application.
        """
        concession = self.get_object()
        if concession.status not in ['PENDING', 'REJECTED']:
            return Response({'error': 'Only pending or rejected applications can be approved'}, status=status.HTTP_400_BAD_REQUEST)
        
        concession.status = 'APPROVED'
        concession.save()
        
        return Response({'message': 'Concession application approved successfully'}, status=status.HTTP_200_OK)
    
    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        """
        Admin can reject a concession application with a reason.
        """
        concession = self.get_object()
        if concession.status != 'PENDING':
            return Response({'error': 'Only pending applications can be rejected'}, status=status.HTTP_400_BAD_REQUEST)
        
        reason = request.data.get('reason', 'No reason provided')
        concession.status = 'REJECTED'
        concession.rejection_reason = reason
        concession.save()
        
        return Response({'message': 'Concession application rejected successfully'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'])
    def update_rejection_reason(self, request, pk=None):
        """
        Admin can update the rejection reason for an application.
        """
        concession = self.get_object()
        reason = request.data.get('reason')
        
        if not reason:
            return Response({'error': 'Reason is required'}, status=status.HTTP_400_BAD_REQUEST)
            
        concession.rejection_reason = reason
        concession.save()
        
        return Response({'message': 'Rejection reason updated successfully'}, status=status.HTTP_200_OK)

