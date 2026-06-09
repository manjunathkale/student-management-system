from rest_framework import generics, filters, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django_filters.rest_framework import DjangoFilterBackend
from .models import Student
from .serializers import StudentListSerializer, StudentDetailSerializer
from .filters import StudentFilter
from .permissions import StudentPermission


class StudentListCreateView(generics.ListCreateAPIView):
    queryset = Student.objects.all()
    permission_classes = [StudentPermission]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = StudentFilter
    search_fields = ['full_name', 'email', 'student_id', 'department', 'course']
    ordering_fields = ['full_name', 'cgpa', 'attendance_percentage', 'admission_date', 'created_at']
    ordering = ['-created_at']
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return StudentDetailSerializer
        return StudentListSerializer


class StudentDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Student.objects.all()
    serializer_class = StudentDetailSerializer
    permission_classes = [StudentPermission]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.is_active = False
        instance.save()
        return Response({'message': 'Student deactivated successfully.'}, status=status.HTTP_200_OK)


class StudentHardDeleteView(APIView):
    permission_classes = [StudentPermission]

    def delete(self, request, pk):
        try:
            student = Student.objects.get(pk=pk)
            student.delete()
            return Response({'message': 'Student permanently deleted.'}, status=status.HTTP_200_OK)
        except Student.DoesNotExist:
            return Response({'error': 'Student not found.'}, status=status.HTTP_404_NOT_FOUND)


class StudentActivateView(APIView):
    permission_classes = [StudentPermission]

    def patch(self, request, pk):
        try:
            student = Student.objects.get(pk=pk)
            student.is_active = True
            student.save()
            return Response({'message': 'Student activated.'}, status=status.HTTP_200_OK)
        except Student.DoesNotExist:
            return Response({'error': 'Student not found.'}, status=status.HTTP_404_NOT_FOUND)
