import { useState, useEffect } from 'react';
import { reportApi } from '../../../services/reportApi';
import { campaignApi } from '../../../services/campaignApi';
import {
  UsersIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ChatBubbleLeftIcon,
  ArrowTrendingUpIcon,
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../../store/useAuthStore';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({
    total_contacts: 0,
    total_campaigns: 0,
    total_sent: 0,
    total_failed: 0,
    total_pending: 0,
  });
  const [recentCampaigns, setRecentCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // ទាញយក Dashboard Stats
      const statsRes = await reportApi.getDashboardStats();
      setStats(statsRes.data.data || statsRes.data);

      // ទាញយក Recent Campaigns (5 ចុងក្រោយ)
      const campaignsRes = await campaignApi.getCampaigns({ per_page: 5 });
      setRecentCampaigns(campaignsRes.data.data?.data || campaignsRes.data.data || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  const successRate = stats.total_sent + stats.total_failed > 0 
    ? ((stats.total_sent / (stats.total_sent + stats.total_failed)) * 100).toFixed(1) 
    : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="text-sm text-gray-500 uppercase tracking-wide font-medium">Campaign Control Center</p>
        <h2 className="text-3xl font-bold text-gray-900 mt-1 font-khmer">
          សួស្តី, {user?.name || 'Admin'} 
        </h2>
        <p className="text-gray-500 mt-1 font-khmer">នេះជាស្ថានភាពទូទៅនៃប្រព័ន្ធ SMS របស់អ្នកនៅថ្ងៃនេះ។</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatCard title="សរុប Contacts" value={stats.total_contacts?.toLocaleString() || 0} icon={UsersIcon} iconColor="text-blue-500" bgColor="bg-blue-50" />
        <StatCard title="សរុប Campaigns" value={stats.total_campaigns?.toLocaleString() || 0} icon={ChatBubbleLeftIcon} iconColor="text-purple-500" bgColor="bg-purple-50" />
        <StatCard title="ផ្ញើជោគជ័យ" value={stats.total_sent?.toLocaleString() || 0} icon={CheckCircleIcon} iconColor="text-green-500" bgColor="bg-green-50" />
        <StatCard title="បរាជ័យ" value={stats.total_failed?.toLocaleString() || 0} icon={XCircleIcon} iconColor="text-red-500" bgColor="bg-red-50" />
        <StatCard title="កំពុងរង់ចាំ" value={stats.total_pending?.toLocaleString() || 0} icon={ClockIcon} iconColor="text-yellow-500" bgColor="bg-yellow-50" />
      </div>

      {/* Success Rate & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Success Rate Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 font-khmer">អត្រាជោគជ័យ (Success Rate)</h3>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className="bg-gradient-to-r from-green-400 to-green-600 h-4 rounded-full transition-all duration-1000"
                  style={{ width: `${successRate}%` }}
                />
              </div>
            </div>
            <p className="text-3xl font-bold text-green-600">{successRate}%</p>
          </div>
          <p className="text-sm text-gray-500 mt-3 font-khmer">
            ផ្អែកលើ SMS ដែលបានផ្ញើសរុប ({(stats.total_sent + stats.total_failed).toLocaleString()} សារ)
          </p>
        </div>

        {/* Recent Campaigns */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 font-khmer">Campaign ថ្មីៗចំនួន ៥</h3>
            <Link to="/campaigns" className="text-sm text-primary-600 hover:text-primary-700 font-medium font-khmer">មើលទាំងអស់ →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs font-semibold text-gray-500 uppercase border-b border-gray-100">
                  <th className="pb-3 font-khmer">ឈ្មោះ</th>
                  <th className="pb-3 font-khmer">ស្ថានភាព</th>
                  <th className="pb-3 font-khmer">ផ្ញើ/សរុប</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentCampaigns.length === 0 ? (
                  <tr><td colSpan="3" className="py-4 text-center text-gray-500 font-khmer">មិនទាន់មាន Campaign</td></tr>
                ) : (
                  recentCampaigns.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="py-3 font-medium text-gray-900 font-khmer">{c.name}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          c.status === 'completed' ? 'bg-green-100 text-green-700' :
                          c.status === 'sending' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'
                        } font-khmer`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3 text-sm text-gray-600 font-khmer">
                        {c.sent_count || 0} / {c.total_recipients || 0}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, iconColor, bgColor }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 font-khmer">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-lg ${bgColor} flex items-center justify-center`}>
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>
      </div>
    </div>
  );
}