from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Avg, Count, Q
from django.utils import timezone
from datetime import timedelta
from students.models import Student


class DashboardStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        total = Student.objects.count()
        active = Student.objects.filter(is_active=True).count()
        inactive = total - active

        avg_cgpa = Student.objects.filter(is_active=True).aggregate(
            avg=Avg('cgpa')
        )['avg'] or 0.0

        avg_attendance = Student.objects.filter(is_active=True).aggregate(
            avg=Avg('attendance_percentage')
        )['avg'] or 0.0

        dept_stats = list(
            Student.objects.filter(is_active=True)
            .values('department')
            .annotate(count=Count('id'), avg_cgpa=Avg('cgpa'))
            .order_by('-count')
        )

        fee_stats = list(
            Student.objects.values('fee_status')
            .annotate(count=Count('id'))
        )

        gender_stats = list(
            Student.objects.filter(is_active=True)
            .values('gender')
            .annotate(count=Count('id'))
        )

        thirty_days_ago = timezone.now().date() - timedelta(days=30)
        recent_admissions = Student.objects.filter(
            admission_date__gte=thirty_days_ago
        ).count()

        recent_students = list(
            Student.objects.filter(is_active=True)
            .order_by('-admission_date')[:5]
            .values('student_id', 'full_name', 'department', 'admission_date', 'cgpa')
        )

        low_attendance = Student.objects.filter(
            is_active=True, attendance_percentage__lt=75
        ).count()

        year_stats = list(
            Student.objects.filter(is_active=True)
            .values('year')
            .annotate(count=Count('id'))
            .order_by('year')
        )

        return Response({
            'total_students': total,
            'active_students': active,
            'inactive_students': inactive,
            'avg_cgpa': round(avg_cgpa, 2),
            'avg_attendance': round(avg_attendance, 2),
            'department_stats': dept_stats,
            'fee_stats': fee_stats,
            'gender_stats': gender_stats,
            'recent_admissions': recent_admissions,
            'recent_students': recent_students,
            'low_attendance_count': low_attendance,
            'year_stats': year_stats,
        })


class DepartmentDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        dept = request.query_params.get('department')
        qs = Student.objects.filter(is_active=True)
        if dept:
            qs = qs.filter(department=dept)

        data = qs.values('semester').annotate(
            count=Count('id'),
            avg_cgpa=Avg('cgpa'),
            avg_attendance=Avg('attendance_percentage')
        ).order_by('semester')
        return Response(list(data))
