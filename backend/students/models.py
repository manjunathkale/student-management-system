from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
import uuid


def student_image_path(instance, filename):
    ext = filename.split('.')[-1]
    return f'students/{instance.student_id}/{uuid.uuid4()}.{ext}'


class Student(models.Model):
    GENDER_CHOICES = [('Male', 'Male'), ('Female', 'Female'), ('Other', 'Other')]
    SEMESTER_CHOICES = [(str(i), f'Semester {i}') for i in range(1, 9)]
    YEAR_CHOICES = [('1', '1st Year'), ('2', '2nd Year'), ('3', '3rd Year'), ('4', '4th Year')]
    FEE_STATUS_CHOICES = [('Paid', 'Paid'), ('Pending', 'Pending'), ('Partial', 'Partial')]
    DEPARTMENT_CHOICES = [
        ('Computer Science', 'Computer Science'),
        ('Information Science', 'Information Science'),
        ('Electronics', 'Electronics'),
        ('Mechanical', 'Mechanical'),
        ('Civil', 'Civil'),
        ('MBA', 'MBA'),
    ]

    student_id = models.CharField(max_length=20, unique=True, editable=False)
    full_name = models.CharField(max_length=150)
    email = models.EmailField(unique=True)
    phone_number = models.CharField(max_length=15)
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES)
    date_of_birth = models.DateField()
    department = models.CharField(max_length=50, choices=DEPARTMENT_CHOICES)
    course = models.CharField(max_length=100)
    semester = models.CharField(max_length=2, choices=SEMESTER_CHOICES)
    year = models.CharField(max_length=1, choices=YEAR_CHOICES)
    address = models.TextField()
    profile_picture = models.ImageField(upload_to=student_image_path, blank=True, null=True)
    attendance_percentage = models.FloatField(
        default=0.0,
        validators=[MinValueValidator(0.0), MaxValueValidator(100.0)]
    )
    cgpa = models.FloatField(
        default=0.0,
        validators=[MinValueValidator(0.0), MaxValueValidator(10.0)]
    )
    fee_status = models.CharField(max_length=10, choices=FEE_STATUS_CHOICES, default='Pending')
    parent_name = models.CharField(max_length=150)
    parent_contact = models.CharField(max_length=15)
    admission_date = models.DateField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'students'
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.student_id:
            dept_code = self.department[:2].upper()
            year_str = str(self.admission_date.year)[-2:]
            count = Student.objects.filter(
                department=self.department
            ).count() + 1
            self.student_id = f"STU{dept_code}{year_str}{count:04d}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.student_id} - {self.full_name}"
