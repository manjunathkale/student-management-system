import { useState } from 'react'
import { toast } from 'react-toastify'
import { exportExcel, exportPDF, importCSV, downloadCSVTemplate } from '../services/reportService'
import { downloadBlob, DEPARTMENTS } from '../utils/formatters'
import { FiDownload, FiUpload, FiFileText, FiFile } from 'react-icons/fi'

const ReportCard = ({ icon, title, description, action, loading, color }) => (
  <div style={{ background: '#fff', borderRadius: 16, padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', height: '100%' }}>
    <div style={{
      width: 48, height: 48, borderRadius: 12, background: `${color}20`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, fontSize: 22,
    }}>{icon}</div>
    <h6 style={{ fontWeight: 700, color: '#1a237e', marginBottom: 8 }}>{title}</h6>
    <p style={{ color: '#888', fontSize: 13, marginBottom: 16 }}>{description}</p>
    {action}
  </div>
)

export default function Reports() {
  const [dept, setDept] = useState('')
  const [csvFile, setCsvFile] = useState(null)
  const [loading, setLoading] = useState({ excel: false, pdf: false, csv: false, template: false })
  const [importResult, setImportResult] = useState(null)

  const setLoad = (key, val) => setLoading(prev => ({ ...prev, [key]: val }))

  const handleExcelExport = async () => {
    setLoad('excel', true)
    try {
      const { data } = await exportExcel(dept ? { department: dept } : {})
      downloadBlob(data, `students_${dept || 'all'}_${new Date().toISOString().slice(0,10)}.xlsx`)
      toast.success('Excel exported!')
    } catch { toast.error('Export failed') }
    finally { setLoad('excel', false) }
  }

  const handlePDFExport = async () => {
    setLoad('pdf', true)
    try {
      const { data } = await exportPDF(dept ? { department: dept } : {})
      downloadBlob(data, `students_${dept || 'all'}_${new Date().toISOString().slice(0,10)}.pdf`)
      toast.success('PDF exported!')
    } catch { toast.error('Export failed') }
    finally { setLoad('pdf', false) }
  }

  const handleCSVImport = async () => {
    if (!csvFile) { toast.error('Please select a CSV file.'); return }
    setLoad('csv', true)
    try {
      const { data } = await importCSV(csvFile)
      setImportResult(data)
      toast.success(`Imported ${data.created} students!`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Import failed')
    } finally { setLoad('csv', false) }
  }

  const handleDownloadTemplate = async () => {
    setLoad('template', true)
    try {
      const { data } = await downloadCSVTemplate()
      downloadBlob(data, 'student_import_template.csv')
      toast.success('Template downloaded!')
    } catch { toast.error('Download failed') }
    finally { setLoad('template', false) }
  }

  const DeptSelect = () => (
    <div className="mb-3">
      <label className="form-label" style={{ fontSize: 12, fontWeight: 600 }}>Filter by Department (optional)</label>
      <select className="form-select form-select-sm" value={dept} onChange={e => setDept(e.target.value)}>
        <option value="">All Departments</option>
        {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
      </select>
    </div>
  )

  return (
    <div>
      <div className="mb-4">
        <h4 style={{ fontWeight: 800, color: '#1a237e', margin: 0 }}>Reports & Data</h4>
        <p style={{ color: '#888', fontSize: 13, margin: 0 }}>Export, import, and manage student data</p>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6 col-lg-4">
          <ReportCard
            icon="📊" title="Export to Excel" color="#388e3c"
            description="Download all student records as a formatted .xlsx spreadsheet."
            action={<>
              <DeptSelect />
              <button className="btn btn-success w-100" onClick={handleExcelExport} disabled={loading.excel} style={{ borderRadius: 10, fontWeight: 600 }}>
                {loading.excel ? <span className="spinner-border spinner-border-sm me-2" /> : <FiDownload className="me-2" />}
                {loading.excel ? 'Exporting...' : 'Export Excel'}
              </button>
            </>}
          />
        </div>

        <div className="col-md-6 col-lg-4">
          <ReportCard
            icon="📄" title="Export to PDF" color="#d32f2f"
            description="Download a printable PDF report of all students."
            action={<>
              <DeptSelect />
              <button className="btn btn-danger w-100" onClick={handlePDFExport} disabled={loading.pdf} style={{ borderRadius: 10, fontWeight: 600 }}>
                {loading.pdf ? <span className="spinner-border spinner-border-sm me-2" /> : <FiFile className="me-2" />}
                {loading.pdf ? 'Generating...' : 'Export PDF'}
              </button>
            </>}
          />
        </div>

        <div className="col-md-6 col-lg-4">
          <ReportCard
            icon="📥" title="Import from CSV" color="#1976d2"
            description="Bulk import students by uploading a CSV file."
            action={<>
              <div className="mb-3">
                <label className="form-label" style={{ fontSize: 12, fontWeight: 600 }}>Select CSV File</label>
                <input type="file" className="form-control form-control-sm" accept=".csv"
                  onChange={e => { setCsvFile(e.target.files[0]); setImportResult(null) }} />
              </div>
              <div className="d-flex gap-2">
                <button className="btn btn-primary flex-grow-1" onClick={handleCSVImport} disabled={loading.csv || !csvFile} style={{ borderRadius: 10, fontWeight: 600 }}>
                  {loading.csv ? <span className="spinner-border spinner-border-sm me-2" /> : <FiUpload className="me-2" />}
                  {loading.csv ? 'Importing...' : 'Import'}
                </button>
                <button className="btn btn-outline-secondary" onClick={handleDownloadTemplate} disabled={loading.template} title="Download CSV Template" style={{ borderRadius: 10 }}>
                  {loading.template ? <span className="spinner-border spinner-border-sm" /> : <FiDownload size={14} />}
                </button>
              </div>
            </>}
          />
        </div>
      </div>

      {importResult && (
        <div style={{ background: '#fff', borderRadius: 16, padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
          <h6 style={{ fontWeight: 700, color: '#1a237e', marginBottom: 16 }}>📋 Import Results</h6>
          <div className="row g-3 mb-3">
            <div className="col-4">
              <div style={{ background: '#e8f5e9', borderRadius: 12, padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#2e7d32' }}>{importResult.created}</div>
                <div style={{ fontSize: 12, color: '#666' }}>Created</div>
              </div>
            </div>
            <div className="col-4">
              <div style={{ background: '#fff3e0', borderRadius: 12, padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#e65100' }}>{importResult.skipped}</div>
                <div style={{ fontSize: 12, color: '#666' }}>Skipped</div>
              </div>
            </div>
            <div className="col-4">
              <div style={{ background: '#ffebee', borderRadius: 12, padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#c62828' }}>{importResult.errors?.length || 0}</div>
                <div style={{ fontSize: 12, color: '#666' }}>Errors</div>
              </div>
            </div>
          </div>
          {importResult.errors?.length > 0 && (
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Errors:</div>
              <div style={{ background: '#ffebee', borderRadius: 10, padding: 12, maxHeight: 200, overflowY: 'auto' }}>
                {importResult.errors.map((e, i) => (
                  <div key={i} style={{ fontSize: 12, color: '#c62828', marginBottom: 4 }}>• {e}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* CSV Template guide */}
      <div style={{ background: '#fff', borderRadius: 16, padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', marginTop: 20 }}>
        <h6 style={{ fontWeight: 700, color: '#1a237e', marginBottom: 16 }}>📋 CSV Import Format</h6>
        <div className="table-responsive">
          <table className="table table-bordered table-sm mb-0" style={{ fontSize: 12 }}>
            <thead style={{ background: '#1976d2', color: '#fff' }}>
              <tr>
                {['full_name','email','phone_number','gender','date_of_birth','department','course','semester','year','address','attendance_percentage','cgpa','fee_status','parent_name','parent_contact','admission_date'].map(h => (
                  <th key={h} style={{ padding: '8px 10px', fontWeight: 600, color: '#fff' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {['Aarav Sharma','aarav@college.edu','9876543210','Male','2000-06-15','Computer Science','B.Tech CSE','3','2','123 MG Rd, Bengaluru','88.5','8.20','Paid','Rajesh Sharma','9876543211','2022-08-01'].map((v, i) => (
                  <td key={i} style={{ padding: '8px 10px', color: '#555' }}>{v}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <button className="btn btn-outline-primary btn-sm mt-3" onClick={handleDownloadTemplate} style={{ borderRadius: 8, fontWeight: 600 }}>
          <FiDownload className="me-1" />Download Template CSV
        </button>
      </div>
    </div>
  )
}
