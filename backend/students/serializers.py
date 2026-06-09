from rest_framework import serializers
from .models import Student


class StudentListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views."""
    class Meta:
        model = Student
        fields = [
            'id', 'student_id', 'full_name', 'email', 'phone_number',
            'department', 'course', 'semester', 'year', 'cgpa',
            'attendance_percentage', 'fee_status', 'is_active',
            'admission_date', 'profile_picture',
        ]


class StudentDetailSerializer(serializers.ModelSerializer):
    """Full serializer for create/update/detail views."""
    class Meta:
        model = Student
        fields = '__all__'
        read_only_fields = ['id', 'student_id', 'created_at', 'updated_at']

    def validate_email(self, value):
        qs = Student.objects.filter(email=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('A student with this email already exists.')
        return value

    def validate_cgpa(self, value):
        if not (0.0 <= value <= 10.0):
            raise serializers.ValidationError('CGPA must be between 0.0 and 10.0.')
        return value

    def validate_attendance_percentage(self, value):
        if not (0.0 <= value <= 100.0):
            raise serializers.ValidationError('Attendance must be between 0 and 100.')
        return value
