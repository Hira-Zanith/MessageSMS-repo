import { useState, useEffect } from 'react';
import { reportApi } from '../../../services/reportApi';
import toast from 'react-hot-toast';
import { ArrowDownTrayIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export default function ReportsPage() {
  const [reportType, setReportType] = useState('sent'); // 'sent' or 'failed'
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    start_date: '',
    end_date: '',
    campaign_id: '',
  });

  useEffect(() => {
    fetchReport();
  }, [reportType]);

  const fetchReport = async () => {
    try {
      setLoading(true);
      let response;
      if (reportType === 'sent') {
        response = await reportApi.getSentMessages(filters);
      } else {
        response = await reportApi.getFailedMessages(filters);
      }
      const reportData = response.data.data?.data || response.data.data || [];
      setData(reportData);
    } catch (error) {
      toast.error('មិនអាចទាញយករបាយការណ៍បានទេ');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (data.length === 0) {
      toast.error('គ្មានទិន្នន័យសម្រាប់ Export');
      return;
    }

    // បង្កើត CSV Header
    const headers = ['Phone', 'Message', 'Campaign', 'Status', 'Sent At', 'Failure Reason'];
    const csvRows = [headers.join(',')];

    // បង្កើត CSV Data
    data.forEach(row => {
      const phone = row.contact?.phone || row.phone || '';
      const message = `"${(row.message || '').replace(/"/g, '""')}"`;
      const campaign = row.campaign?.name || row.campaign_name || '-';
      const status = row.status || '-';
      const sentAt = row.sent_at ? new Date(row.sent_at).toLocaleString('km-KH') : '-';
      const reason = `"${(row.failed_reason || row.error_message || '-').replace(/"/g, '""')}"`;
      
      csvRows.push(`${phone},${message},${campaign},${status},${sentAt},${reason}`);
    });

    // Download File
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `report_${reportType}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Export CSV ជោគជ័យ!');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-khmer">របាយការណ៍ (Reports)</h1>
          <p className="text-gray-500 mt-1 font-khmer">មើល និង Export ទិន្នន័យ SMS</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors font-khmer"
        >
          <ArrowDownTrayIcon className="w-5 h-5" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1 font-khmer">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 font-khmer"
            >
              <option value="sent">ផ្ញើជោគជ័យ (Sent)</option>
              <option value="failed">បរាជ័យ (Failed)</option>
            </select>
          </div>
          <div className="min-w-[150px]">
            <label className="block text-sm font-medium text-gray-700 mb-1 font-khmer">ចាប់ពី</label>
            <input
              type="date"
              value={filters.start_date}
              onChange={(e) => setFilters({ ...filters, start_date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="min-w-[150px]">
            <label className="block text-sm font-medium text-gray-700 mb-1 font-khmer">ដល់</label>
            <input
              type="date"
              value={filters.end_date}
              onChange={(e) => setFilters({ ...filters, end_date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <button
            onClick={fetchReport}
            className="px-6 py-2 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-lg transition-colors font-khmer"
          >
            ច្រោះ (Filter)
          </button>
        </div>
      </div>

      {/* Report Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase font-khmer">លេខទូរស័ព្ទ</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase font-khmer">សារ</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase font-khmer">Campaign</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase font-khmer">ស្ថានភាព</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase font-khmer">កាលបរិច្ឆេទ</th>
                {reportType === 'failed' && <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase font-khmer">មូលហេតុ</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-500 font-khmer">កំពុងផ្ទុក...</td></tr>
              ) : data.length === 0 ? (
                <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-500 font-khmer">មិនមានទិន្នន័យ</td></tr>
              ) : (
                data.map((row, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900 font-mono">{row.contact?.phone || row.phone}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate font-khmer">{row.message}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 font-khmer">{row.campaign?.name || row.campaign_name || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        row.status === 'sent' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      } font-khmer`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 font-khmer">
                      {row.sent_at ? new Date(row.sent_at).toLocaleString('km-KH') : '-'}
                    </td>
                    {reportType === 'failed' && (
                      <td className="px-6 py-4 text-sm text-red-600 font-khmer">{row.failed_reason || row.error_message || '-'}</td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}