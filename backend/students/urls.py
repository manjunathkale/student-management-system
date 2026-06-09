from django.urls import path
from .views import (
    StudentListCreateView, StudentDetailView,
    StudentHardDeleteView, StudentActivateView
)

urlpatterns = [
    path('', StudentListCreateView.as_view(), name='student-list'),
    path('<int:pk>/', StudentDetailView.as_view(), name='student-detail'),
    path('<int:pk>/hard-delete/', StudentHardDeleteView.as_view(), name='student-hard-delete'),
    path('<int:pk>/activate/', StudentActivateView.as_view(), name='student-activate'),
]
