import time
import json
from .models import ActivityLog

EXCLUDED_PATHS = ['/admin/', '/static/', '/media/', '/api/auth/token/refresh/']


class ActivityLogMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        start = time.time()
        response = self.get_response(request)
        duration = (time.time() - start) * 1000

        path = request.path
        if any(path.startswith(ep) for ep in EXCLUDED_PATHS):
            return response

        try:
            user = request.user if request.user.is_authenticated else None

            body_summary = ''
            if request.method in ('POST', 'PUT', 'PATCH'):
                try:
                    body = json.loads(request.body.decode('utf-8'))
                    safe = {k: v for k, v in body.items() if k not in ('password', 'token', 'refresh')}
                    body_summary = json.dumps(safe)[:500]
                except Exception:
                    body_summary = ''

            ip = (
                request.META.get('HTTP_X_FORWARDED_FOR', '').split(',')[0].strip()
                or request.META.get('REMOTE_ADDR', '')
            )

            ActivityLog.objects.create(
                user=user,
                method=request.method,
                path=path,
                status_code=response.status_code,
                ip_address=ip or None,
                user_agent=request.META.get('HTTP_USER_AGENT', '')[:300],
                body_summary=body_summary,
                response_time_ms=round(duration, 2),
            )
        except Exception:
            pass

        return response
