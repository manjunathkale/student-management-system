from rest_framework.permissions import BasePermission, SAFE_METHODS


class StudentPermission(BasePermission):
    """
    Admin  -> full CRUD
    Staff  -> read + create + update
    Viewer -> read only
    """
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        if request.user.role == 'admin':
            return True
        if request.user.role == 'staff':
            return request.method in (*SAFE_METHODS, 'POST', 'PUT', 'PATCH')
        return request.method in SAFE_METHODS

    def has_object_permission(self, request, view, obj):
        if request.user.role == 'admin':
            return True
        if request.user.role == 'staff':
            return request.method != 'DELETE'
        return request.method in SAFE_METHODS
