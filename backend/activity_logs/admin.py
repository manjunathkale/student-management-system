from django.contrib import admin
from .models import ActivityLog


@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ['timestamp', 'user', 'method', 'path', 'status_code', 'response_time_ms']
    list_filter = ['method', 'status_code']
    search_fields = ['path', 'user__username', 'ip_address']
    readonly_fields = ['user', 'method', 'path', 'status_code', 'ip_address',
                       'user_agent', 'body_summary', 'response_time_ms', 'timestamp']
    ordering = ['-timestamp']
