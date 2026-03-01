from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import TravelCard
from .serializers import TravelCardSerializer
from decimal import Decimal
import uuid

class TravelCardViewSet(viewsets.ModelViewSet):
    """
    ViewSet for handling Travel Cards.
    """
    serializer_class = TravelCardSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_staff:
            return TravelCard.objects.all()
        return TravelCard.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # Auto-generate a unique card number
        card_number = str(uuid.uuid4().int)[:16] 
        serializer.save(user=self.request.user, card_number=card_number)

    @action(detail=True, methods=['post'])
    def topup(self, request, pk=None):
        card = self.get_object()
        amount_str = request.data.get('amount')

        if not amount_str:
             return Response({"error": "Amount is required"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            amount = Decimal(str(amount_str))
            if amount <= 0:
                raise ValueError
        except (ValueError, Exception):
             return Response({"error": "Amount must be a positive number"}, status=status.HTTP_400_BAD_REQUEST)

        # 1. Fetch User's Bank Account
        from users.models import BankAccount
        try:
            bank_acc = card.user.bank_account
        except BankAccount.DoesNotExist:
            # For existing users during dev, create one if missing
            import random
            bank_acc = BankAccount.objects.create(
                user=card.user, 
                account_number="".join([str(random.randint(0, 9)) for _ in range(12)])
            )

        # 2. Check Sufficient Funds
        if bank_acc.balance < amount:
            return Response({
                "error": "Payment failed: Insufficient funds in bank account."
            }, status=status.HTTP_400_BAD_REQUEST)

        # 3. Process Transaction
        bank_acc.balance -= amount
        bank_acc.save()

        card.balance += amount
        card.save()

        # Simulate network delay for realism
        import time
        time.sleep(1.5)

        return Response({
            "status": "success",
            "new_balance": card.balance,
            "bank_balance": bank_acc.balance,
            "message": f"Successfully recharged ₹{amount}. ₹{amount} deducted from bank."
        })

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def block(self, request, pk=None):
        card = self.get_object()
        card.is_active = False
        card.save()
        return Response({'status': 'card blocked', 'is_active': False})
