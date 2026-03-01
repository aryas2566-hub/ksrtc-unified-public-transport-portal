from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register, name='register'),
    path('profile/', views.manage_profile, name='profile'),
    path('request-reset/', views.request_password_reset, name='request_reset'),
    path('reset-password/', views.reset_password, name='reset_password'),
    path('test-auth/', views.test_auth, name='test_auth'),
    path('bank-balance/', views.get_bank_balance, name='bank_balance'),
]
