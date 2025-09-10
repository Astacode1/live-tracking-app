import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Download, FileText, FileSpreadsheet, Loader2 } from 'lucide-react';
import api from '../lib/api';

export const ReportsPage = () => {
  const { user, logout } = useAuth();
  const [isExportingCSV, setIsExportingCSV] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const downloadFile = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleExportCSV = async () => {
    try {
      setIsExportingCSV(true);
      setMessage(null);

      const response = await api.get('/reports/csv', {
        responseType: 'blob'
      });

      // Extract filename from Content-Disposition header or use default
      const contentDisposition = response.headers['content-disposition'];
      let filename = 'time-tracker-export.csv';
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }

      downloadFile(response.data, filename);
      showMessage('success', 'CSV export downloaded successfully!');
    } catch (error) {
      console.error('CSV export failed:', error);
      showMessage('error', 'Failed to export CSV. Please try again.');
    } finally {
      setIsExportingCSV(false);
    }
  };

  const handleExportPDF = async () => {
    try {
      setIsExportingPDF(true);
      setMessage(null);

      const response = await api.get('/reports/pdf', {
        responseType: 'blob'
      });

      // Extract filename from Content-Disposition header or use default
      const contentDisposition = response.headers['content-disposition'];
      let filename = 'time-tracker-report.pdf';
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }

      downloadFile(response.data, filename);
      showMessage('success', 'PDF report downloaded successfully!');
    } catch (error) {
      console.error('PDF export failed:', error);
      showMessage('error', 'Failed to export PDF. Please try again.');
    } finally {
      setIsExportingPDF(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">
                Reports & Export
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <nav className="flex space-x-4">
                <Link
                  to="/dashboard"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Dashboard
                </Link>
                <Link
                  to="/tasks"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Tasks
                </Link>
                <Link
                  to="/live"
                  className="text-green-600 hover:text-green-700 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Live Charts
                </Link>
              </nav>
              <span className="text-gray-700">Welcome, {user.name}</span>
              <button
                onClick={logout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Message Display */}
          {message && (
            <div className={`mb-6 p-4 rounded-md ${
              message.type === 'success' 
                ? 'bg-green-50 border border-green-200 text-green-800'
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}>
              <p className="text-sm font-medium">{message.text}</p>
            </div>
          )}

          {/* Page Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Export Your Data</h2>
            <p className="text-gray-600">
              Download your time tracking data and reports in different formats.
            </p>
          </div>

          {/* Export Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* CSV Export Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <FileSpreadsheet className="h-6 w-6 text-green-600" />
                  <div>
                    <CardTitle>Export as CSV</CardTitle>
                    <CardDescription>
                      Download raw task data in CSV format
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Get all your tasks, time entries, categories, and durations in a spreadsheet-friendly format. 
                  Perfect for further analysis or backup purposes.
                </p>
                <div className="space-y-2 text-xs text-gray-500 mb-4">
                  <p>• Task titles and descriptions</p>
                  <p>• Category information with colors</p>
                  <p>• Individual time entries with start/end times</p>
                  <p>• Duration calculations in minutes and formatted time</p>
                </div>
                <button
                  onClick={handleExportCSV}
                  disabled={isExportingCSV}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center justify-center space-x-2 transition-colors"
                >
                  {isExportingCSV ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Generating CSV...</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      <span>Export CSV</span>
                    </>
                  )}
                </button>
              </CardContent>
            </Card>

            {/* PDF Export Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <FileText className="h-6 w-6 text-red-600" />
                  <div>
                    <CardTitle>Export as PDF</CardTitle>
                    <CardDescription>
                      Download a formatted report with charts and statistics
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Get a professional-looking report with summary statistics, category breakdowns, 
                  top tasks, and recent activity. Great for sharing or presentations.
                </p>
                <div className="space-y-2 text-xs text-gray-500 mb-4">
                  <p>• Summary statistics (today, week, month)</p>
                  <p>• Category breakdown with visual indicators</p>
                  <p>• Top 3 most time-consuming tasks</p>
                  <p>• Recent activity overview</p>
                </div>
                <button
                  onClick={handleExportPDF}
                  disabled={isExportingPDF}
                  className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center justify-center space-x-2 transition-colors"
                >
                  {isExportingPDF ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Generating PDF...</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      <span>Export PDF</span>
                    </>
                  )}
                </button>
              </CardContent>
            </Card>
          </div>

          {/* Additional Information */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="text-lg">Export Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-600">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Data Privacy</h4>
                  <p>
                    All exports contain only your personal data. No other user's information 
                    is included in the export files.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">File Formats</h4>
                  <p>
                    CSV files can be opened in Excel, Google Sheets, or any spreadsheet application. 
                    PDF files are universally compatible.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Data Freshness</h4>
                  <p>
                    Exports include all data up to the moment of generation, including the current day's 
                    time tracking sessions.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">File Names</h4>
                  <p>
                    Export files are automatically named with the current date to help you organize 
                    multiple exports over time.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};
