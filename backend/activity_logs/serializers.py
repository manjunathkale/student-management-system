from rest_framework import serializers
from .models import ActivityLog


class ActivityLogSerializer(serializers.ModelSerializer):
    username = serializers.SerializerMethodField()

    class Meta:
        model = ActivityLog
        fields = [
            'id', 'username', 'method', 'path', 'status_code',
            'ip_address', 'body_summary', 'response_time_ms', 'timestamp'
        ]

    def get_username(self, obj):
        return obj.user.username if obj.user else 'Anonymous'
