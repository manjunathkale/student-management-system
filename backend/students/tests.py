from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from accounts.models import User
from .models import Student
import datetime


class StudentTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            username='admin', password='Admin@1234', role='admin'
        )
        self.client.force_authenticate(user=self.admin)
        self.student_data = {
            'full_name': 'Test Student',
            'email': 'test@student.com',
            'phone_number': '9876543210',
            'gender': 'Male',
            'date_of_birth': '2000-01-01',
            'department': 'Computer Science',
            'course': 'B.Tech CSE',
            'semester': '3',
            'year': '2',
            'address': '123 Test Street',
            'attendance_percentage': 85.0,
            'cgpa': 8.5,
            'fee_status': 'Paid',
            'parent_name': 'Parent Name',
            'parent_contact': '9876543211',
            'admission_date': '2022-08-01',
        }

    def test_create_student(self):
        res = self.client.post(reverse('student-list'), self.student_data, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn('student_id', res.data)

    def test_list_students(self):
        res = self.client.get(reverse('student-list'))
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_search_students(self):
        res = self.client.get(reverse('student-list') + '?search=Test')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
