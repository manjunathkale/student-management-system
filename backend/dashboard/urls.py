from django.urls import path
from .views import DashboardStatsView, DepartmentDetailView

urlpatterns = [
    path('stats/', DashboardStatsView.as_view(), name='dashboard-stats'),
    path('department/', DepartmentDetailView.as_view(), name='department-detail'),
]
