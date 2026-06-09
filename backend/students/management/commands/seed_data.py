from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from students.models import Student
from faker import Faker
import random
from datetime import date, timedelta

User = get_user_model()
fake = Faker('en_IN')


DEPARTMENTS = {
    'Computer Science': ['B.Tech CSE', 'B.Tech CSE (AI&ML)', 'B.Tech CSE (Data Science)'],
    'Information Science': ['B.Tech ISE', 'B.Tech ISE (Cyber Security)'],
    'Electronics': ['B.Tech ECE', 'B.Tech EEE'],
    'Mechanical': ['B.Tech Mechanical', 'B.Tech Mechatronics'],
    'Civil': ['B.Tech Civil', 'B.Tech Environmental'],
    'MBA': ['MBA (Finance)', 'MBA (HR)', 'MBA (Marketing)'],
}

FIRST_NAMES = [
    'Aarav','Aditya','Akash','Akshay','Amith','Ananya','Anil','Anjali','Arjun','Aryan',
    'Bhavya','Charan','Deepa','Deepak','Divya','Esha','Farhan','Geetha','Harish','Harsha',
    'Ishaan','Jaya','Kavya','Keerthi','Kiran','Kriti','Kumar','Lakshmi','Madhav','Mahesh',
    'Meera','Mohan','Nandini','Naveen','Neha','Nikhil','Nisha','Pallavi','Pooja','Prabhu',
    'Pradeep','Priya','Rahul','Rajan','Rajesh','Riya','Rohit','Sachin','Sahana','Sandeep',
    'Sangeetha','Sanjay','Shiva','Shreya','Siddharth','Sneha','Suresh','Tanya','Uday','Vikas',
]

LAST_NAMES = [
    'Sharma','Verma','Reddy','Kumar','Singh','Nair','Pillai','Rao','Gupta','Patel',
    'Iyer','Menon','Joshi','Desai','Pandey','Mishra','Tiwari','Shetty','Hegde','Kulkarni',
]

ADDRESSES = [
    '12 MG Road, Bengaluru', '45 Residency Road, Bengaluru', '78 Indiranagar, Bengaluru',
    '23 Koramangala, Bengaluru', '56 Whitefield, Bengaluru', '89 Jayanagar, Bengaluru',
    '34 HSR Layout, Bengaluru', '67 Marathahalli, Bengaluru', '90 JP Nagar, Bengaluru',
    '15 BTM Layout, Bengaluru', '48 Rajajinagar, Bengaluru', '72 Yelahanka, Bengaluru',
    '19 Hebbal, Bengaluru', '55 Electronic City, Bengaluru', '83 Malleshwaram, Bengaluru',
]


def random_phone():
    return f"9{''.join([str(random.randint(0,9)) for _ in range(9)])}"


def random_dob(year_of_study):
    base_age = 17 + int(year_of_study)
    birth_year = date.today().year - base_age - random.randint(0, 2)
    birth_month = random.randint(1, 12)
    birth_day = random.randint(1, 28)
    return date(birth_year, birth_month, birth_day)


def random_admission_date(year_of_study):
    years_ago = int(year_of_study) - 1
    base = date.today().replace(month=8, day=1)
    admission_year = base.year - years_ago
    return date(admission_year, 8, random.randint(1, 15))


class Command(BaseCommand):
    help = 'Seed 50 realistic student records and create a default admin user'

    def handle(self, *args, **options):
        self.stdout.write(self.style.MIGRATE_HEADING('🌱 Seeding database...'))

        # Create admin user
        if not User.objects.filter(username='admin').exists():
            User.objects.create_superuser(
                username='admin',
                email='admin@studentms.com',
                password='Admin@1234',
                first_name='System',
                last_name='Admin',
                role='admin',
            )
            self.stdout.write(self.style.SUCCESS('✅ Admin user created → admin / Admin@1234'))
        else:
            self.stdout.write('ℹ️  Admin user already exists.')

        # Create staff user
        if not User.objects.filter(username='staff').exists():
            User.objects.create_user(
                username='staff',
                email='staff@studentms.com',
                password='Staff@1234',
                first_name='Staff',
                last_name='User',
                role='staff',
            )
            self.stdout.write(self.style.SUCCESS('✅ Staff user created → staff / Staff@1234'))

        # Clear existing students
        Student.objects.all().delete()
        self.stdout.write('🗑️  Cleared existing students.')

        used_emails = set()
        students_created = 0
        target = 50

        dept_list = list(DEPARTMENTS.keys())
        # Distribute: ~9 per dept (6 depts → 54 slots, take first 50)
        distribution = []
        for dept in dept_list:
            distribution.extend([dept] * 9)
        random.shuffle(distribution)
        distribution = distribution[:target]

        for i, dept in enumerate(distribution):
            courses = DEPARTMENTS[dept]
            course = random.choice(courses)
            year = str(random.randint(1, 4))
            semester = str(random.randint(1, 2) + (int(year) - 1) * 2)

            first_name = random.choice(FIRST_NAMES)
            last_name = random.choice(LAST_NAMES)
            full_name = f"{first_name} {last_name}"

            base_email = f"{first_name.lower()}.{last_name.lower()}{random.randint(10,999)}@college.edu"
            while base_email in used_emails:
                base_email = f"{first_name.lower()}.{last_name.lower()}{random.randint(100,9999)}@college.edu"
            used_emails.add(base_email)

            gender = random.choice(['Male', 'Female', 'Male', 'Female', 'Male'])
            dob = random_dob(year)
            admission_date = random_admission_date(year)

            # Realistic CGPA distribution
            cgpa_ranges = [(9.0, 10.0, 0.1), (7.5, 9.0, 0.2), (6.0, 7.5, 0.4), (5.0, 6.0, 0.3)]
            rand = random.random()
            cumulative = 0
            cgpa = 7.0
            for low, high, prob in cgpa_ranges:
                cumulative += prob
                if rand <= cumulative:
                    cgpa = round(random.uniform(low, high), 2)
                    break

            # Attendance correlated with CGPA
            if cgpa >= 8.5:
                attendance = round(random.uniform(85, 99), 1)
            elif cgpa >= 7.0:
                attendance = round(random.uniform(70, 90), 1)
            else:
                attendance = round(random.uniform(55, 80), 1)

            fee_choices = ['Paid', 'Paid', 'Paid', 'Pending', 'Partial']
            fee_status = random.choice(fee_choices)

            parent_first = random.choice(FIRST_NAMES)
            parent_last = last_name

            student = Student(
                full_name=full_name,
                email=base_email,
                phone_number=random_phone(),
                gender=gender,
                date_of_birth=dob,
                department=dept,
                course=course,
                semester=semester,
                year=year,
                address=random.choice(ADDRESSES),
                attendance_percentage=attendance,
                cgpa=cgpa,
                fee_status=fee_status,
                parent_name=f"{parent_first} {parent_last}",
                parent_contact=random_phone(),
                admission_date=admission_date,
                is_active=random.choices([True, False], weights=[90, 10])[0],
            )
            student.save()
            students_created += 1

        self.stdout.write(self.style.SUCCESS(f'✅ {students_created} students seeded successfully!'))
        self.stdout.write(self.style.SUCCESS('\n📋 Login Credentials:'))
        self.stdout.write('   Admin  → username: admin   | password: Admin@1234')
        self.stdout.write('   Staff  → username: staff   | password: Staff@1234')
        self.stdout.write('\n🚀 Run: python manage.py runserver')
