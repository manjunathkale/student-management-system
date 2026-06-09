from django.contrib import admin
from .models import Student


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ['student_id', 'full_name', 'department', 'year', 'cgpa',
                    'attendance_percentage', 'fee_status', 'is_active']
    list_filter = ['department', 'year', 'semester', 'fee_status', 'gender', 'is_active']
    search_fields = ['student_id', 'full_name', 'email']
    readonly_fields = ['student_id', 'created_at', 'updated_at']
    list_per_page = 25
