from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from accounts.models import User


class ReportTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            username='admin', password='Admin@1234', role='admin'
        )
        self.client.force_authenticate(user=self.admin)

    def test_export_excel(self):
        res = self.client.get(reverse('export-excel'))
        self.assertEqual(res.status_code, 200)

    def test_export_pdf(self):
        res = self.client.get(reverse('export-pdf'))
        self.assertEqual(res.status_code, 200)

    def test_csv_template(self):
        res = self.client.get(reverse('csv-template'))
        self.assertEqual(res.status_code, 200)
