import csv
import io
from datetime import datetime

from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter

from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib import colors
from reportlab.lib.units import cm
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet

from students.models import Student
from students.serializers import StudentListSerializer
from accounts.permissions import IsAdminOrStaff


class ExportExcelView(APIView):
    permission_classes = [IsAdminOrStaff]

    def get(self, request):
        students = Student.objects.all().order_by('department', 'full_name')
        dept = request.query_params.get('department')
        if dept:
            students = students.filter(department=dept)

        wb = Workbook()
        ws = wb.active
        ws.title = "Students"

        header_font = Font(bold=True, color="FFFFFF", size=11)
        header_fill = PatternFill("solid", fgColor="1976D2")
        header_align = Alignment(horizontal="center", vertical="center")

        headers = [
            'Student ID', 'Full Name', 'Email', 'Phone', 'Gender', 'Date of Birth',
            'Department', 'Course', 'Semester', 'Year', 'CGPA',
            'Attendance %', 'Fee Status', 'Parent Name', 'Parent Contact',
            'Admission Date', 'Active'
        ]

        for col_num, header in enumerate(headers, 1):
            cell = ws.cell(row=1, column=col_num, value=header)
            cell.font = header_font
            cell.fill = header_fill
            cell.alignment = header_align

        for row_num, s in enumerate(students, 2):
            row_data = [
                s.student_id, s.full_name, s.email, s.phone_number, s.gender,
                str(s.date_of_birth), s.department, s.course, s.semester, s.year,
                s.cgpa, s.attendance_percentage, s.fee_status,
                s.parent_name, s.parent_contact, str(s.admission_date),
                'Yes' if s.is_active else 'No'
            ]
            for col_num, value in enumerate(row_data, 1):
                cell = ws.cell(row=row_num, column=col_num, value=value)
                if row_num % 2 == 0:
                    cell.fill = PatternFill("solid", fgColor="E3F2FD")

        for col_num in range(1, len(headers) + 1):
            ws.column_dimensions[get_column_letter(col_num)].width = 18

        response = HttpResponse(
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = f'attachment; filename="students_{datetime.now().strftime("%Y%m%d")}.xlsx"'
        wb.save(response)
        return response


class ExportPDFView(APIView):
    permission_classes = [IsAdminOrStaff]

    def get(self, request):
        students = Student.objects.all().order_by('department', 'full_name')
        dept = request.query_params.get('department')
        if dept:
            students = students.filter(department=dept)

        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=landscape(A4),
                                leftMargin=1*cm, rightMargin=1*cm,
                                topMargin=1.5*cm, bottomMargin=1.5*cm)

        styles = getSampleStyleSheet()
        elements = []

        title = Paragraph(
            f"<b>Student Management System — Student Report</b><br/>"
            f"<font size=9>Generated: {datetime.now().strftime('%d %b %Y %H:%M')}</font>",
            styles['Title']
        )
        elements.append(title)
        elements.append(Spacer(1, 0.5*cm))

        table_data = [['ID', 'Name', 'Department', 'Course', 'Sem', 'Year', 'CGPA', 'Att%', 'Fee']]
        for s in students:
            table_data.append([
                s.student_id, s.full_name[:22], s.department[:15],
                s.course[:18], s.semester, s.year,
                f"{s.cgpa:.1f}", f"{s.attendance_percentage:.1f}%", s.fee_status
            ])

        table = Table(table_data, repeatRows=1)
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1976D2')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 9),
            ('FONTSIZE', (0, 1), (-1, -1), 8),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#E3F2FD')]),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ('ROWHEIGHT', (0, 0), (-1, -1), 18),
        ]))
        elements.append(table)

        doc.build(elements)
        buffer.seek(0)
        response = HttpResponse(buffer, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="students_{datetime.now().strftime("%Y%m%d")}.pdf"'
        return response


class ImportCSVView(APIView):
    permission_classes = [IsAdminOrStaff]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        file = request.FILES.get('file')
        if not file:
            return Response({'error': 'No file provided.'}, status=status.HTTP_400_BAD_REQUEST)
        if not file.name.endswith('.csv'):
            return Response({'error': 'File must be a CSV.'}, status=status.HTTP_400_BAD_REQUEST)

        decoded = file.read().decode('utf-8')
        reader = csv.DictReader(io.StringIO(decoded))

        created, skipped, errors = 0, 0, []
        required = ['full_name', 'email', 'phone_number', 'gender', 'date_of_birth',
                    'department', 'course', 'semester', 'year', 'address',
                    'attendance_percentage', 'cgpa', 'fee_status',
                    'parent_name', 'parent_contact', 'admission_date']

        for i, row in enumerate(reader, 2):
            try:
                missing = [f for f in required if not row.get(f, '').strip()]
                if missing:
                    errors.append(f"Row {i}: Missing {missing}")
                    skipped += 1
                    continue

                if Student.objects.filter(email=row['email'].strip()).exists():
                    errors.append(f"Row {i}: Email {row['email']} already exists.")
                    skipped += 1
                    continue

                Student.objects.create(
                    full_name=row['full_name'].strip(),
                    email=row['email'].strip(),
                    phone_number=row['phone_number'].strip(),
                    gender=row['gender'].strip(),
                    date_of_birth=row['date_of_birth'].strip(),
                    department=row['department'].strip(),
                    course=row['course'].strip(),
                    semester=row['semester'].strip(),
                    year=row['year'].strip(),
                    address=row['address'].strip(),
                    attendance_percentage=float(row['attendance_percentage']),
                    cgpa=float(row['cgpa']),
                    fee_status=row['fee_status'].strip(),
                    parent_name=row['parent_name'].strip(),
                    parent_contact=row['parent_contact'].strip(),
                    admission_date=row['admission_date'].strip(),
                )
                created += 1
            except Exception as e:
                errors.append(f"Row {i}: {str(e)}")
                skipped += 1

        return Response({
            'created': created,
            'skipped': skipped,
            'errors': errors[:20],
        }, status=status.HTTP_200_OK)


class CSVTemplateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="student_import_template.csv"'
        writer = csv.writer(response)
        writer.writerow([
            'full_name', 'email', 'phone_number', 'gender', 'date_of_birth',
            'department', 'course', 'semester', 'year', 'address',
            'attendance_percentage', 'cgpa', 'fee_status',
            'parent_name', 'parent_contact', 'admission_date'
        ])
        writer.writerow([
            'John Doe', 'john@example.com', '9876543210', 'Male', '2000-06-15',
            'Computer Science', 'B.Tech CSE', '3', '2', '123 Main St',
            '88.5', '8.2', 'Paid', 'Jane Doe', '9876543211', '2022-08-01'
        ])
        return response
