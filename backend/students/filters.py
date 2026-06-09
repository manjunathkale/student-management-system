import django_filters
from .models import Student


class StudentFilter(django_filters.FilterSet):
    full_name = django_filters.CharFilter(lookup_expr='icontains')
    email = django_filters.CharFilter(lookup_expr='icontains')
    department = django_filters.ChoiceFilter(choices=Student.DEPARTMENT_CHOICES)
    gender = django_filters.ChoiceFilter(choices=Student.GENDER_CHOICES)
    year = django_filters.ChoiceFilter(choices=Student.YEAR_CHOICES)
    semester = django_filters.ChoiceFilter(choices=Student.SEMESTER_CHOICES)
    fee_status = django_filters.ChoiceFilter(choices=Student.FEE_STATUS_CHOICES)
    is_active = django_filters.BooleanFilter()
    cgpa_min = django_filters.NumberFilter(field_name='cgpa', lookup_expr='gte')
    cgpa_max = django_filters.NumberFilter(field_name='cgpa', lookup_expr='lte')
    attendance_min = django_filters.NumberFilter(field_name='attendance_percentage', lookup_expr='gte')
    attendance_max = django_filters.NumberFilter(field_name='attendance_percentage', lookup_expr='lte')
    admission_date_from = django_filters.DateFilter(field_name='admission_date', lookup_expr='gte')
    admission_date_to = django_filters.DateFilter(field_name='admission_date', lookup_expr='lte')

    class Meta:
        model = Student
        fields = [
            'full_name', 'email', 'department', 'gender', 'year',
            'semester', 'fee_status', 'is_active',
        ]
