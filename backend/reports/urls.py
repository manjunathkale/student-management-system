from django.urls import path
from .views import ExportExcelView, ExportPDFView, ImportCSVView, CSVTemplateView

urlpatterns = [
    path('export/excel/', ExportExcelView.as_view(), name='export-excel'),
    path('export/pdf/', ExportPDFView.as_view(), name='export-pdf'),
    path('import/csv/', ImportCSVView.as_view(), name='import-csv'),
    path('template/csv/', CSVTemplateView.as_view(), name='csv-template'),
]
