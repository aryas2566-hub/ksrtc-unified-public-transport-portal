from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from .serializers import RegisterSerializer, UserProfileSerializer
from .models import User

@api_view(['POST'])
@permission_classes([AllowAny])
def request_password_reset(request):
    """
    Check if user exists and notify them (simulated email).
    """
    email = request.data.get('email')
    if not email:
        return Response({"error": "Email is required"}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        user = User.objects.get(email=email)
        # In a real app, you would send an email with a token here.
        # For this project, we'll return success to let the frontend proceed.
        return Response({"message": "Password reset request initiated. Please enter your new password."}, status=status.HTTP_200_OK)
    except User.DoesNotExist:
        # We return success even if user doesn't exist for security (don't reveal registered emails)
        # But for this project, let's be helpful.
        return Response({"error": "No user found with this email"}, status=status.HTTP_404_NOT_FOUND)

@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password(request):
    """
    Update password for the user with the given email.
    """
    email = request.data.get('email')
    new_password = request.data.get('new_password')
    
    if not email or not new_password:
        return Response({"error": "Email and new password are required"}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        user = User.objects.get(email=email)
        user.set_password(new_password)
        user.save()
        return Response({"message": "Password has been reset successfully"}, status=status.HTTP_200_OK)
    except User.DoesNotExist:
        return Response({"error": "No user found with this email"}, status=status.HTTP_404_NOT_FOUND)

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """
    Register a new user.
    """
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response({
            "message": "User registered successfully",
            "user": {
                "username": user.username,
                "role": user.role
            }
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def manage_profile(request):
    """
    Get or Update the current user's profile.
    """
    user = request.user
    
    if request.method == 'GET':
        serializer = UserProfileSerializer(user)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = UserProfileSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_bank_balance(request):
    """
    Retrieve user's mock bank balance.
    """
    from .models import BankAccount
    import random
    
    try:
        bank_acc = request.user.bank_account
    except Exception:
        # Create one if missing (robustness for existing users)
        bank_acc = BankAccount.objects.create(
            user=request.user, 
            account_number="".join([str(random.randint(0, 9)) for _ in range(12)])
        )
        
    return Response({
        "balance": bank_acc.balance,
        "account_number": bank_acc.account_number
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def test_auth(request):
    """
    Simple Token Verification Endpoint
    """
    return Response({
        "message": "You are authenticated",
        "user_id": request.user.id,
        "username": request.user.username,
        "role": request.user.role
    })
