from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from accounts.models import User


class DashboardTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            username='admin', password='Admin@1234', role='admin'
        )
        self.client.force_authenticate(user=self.admin)

    def test_dashboard_stats(self):
        res = self.client.get(reverse('dashboard-stats'))
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('total_students', res.data)
