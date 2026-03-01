from django.db import models
from users.models import User

class StudentConcession(models.Model):
    STATUS_CHOICES = (
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
    )

    VALIDITY_CHOICES = (
        (3, '3 Months'),
        (6, '6 Months'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    full_name = models.CharField(max_length=200, default='')
    phone_number = models.CharField(max_length=15, default='')
    institution_name = models.CharField(max_length=200)
    depot_name = models.CharField(max_length=100, default='')
    course = models.CharField(max_length=100, default='')
    academic_year = models.CharField(max_length=20, default='')
    age = models.PositiveIntegerField(null=True, blank=True)
    document = models.FileField(upload_to='concession_docs/')
    validity_months = models.IntegerField(choices=VALIDITY_CHOICES, default=3)
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    payment_status = models.CharField(max_length=20, default='PENDING')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    rejection_reason = models.TextField(blank=True, null=True)
    applied_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.full_name or self.user.username} - {self.status}"



