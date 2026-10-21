import { useState, useEffect } from 'react';
import { reportApi } from '../../../services/reportApi';
import { campaignApi } from '../../../services/campaignApi';
import {
  UsersIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ChatBubbleLeftRightIcon,
  ArrowTrendingUpIcon,
  PlusIcon,
  ArrowUpTrayIcon,
  DocumentChartBarIcon,
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../../store/useAuthStore';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({
    total_contacts: 0,
    total_campaigns: 0,
    total_messages: 0,
    total_sent: 0,
    total_delivered: 0,
    total_failed: 0,
    total_pending: 0,
    delivery_rate: 0,
  });
  const [recentCampaigns, setRecentCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      // ទាញយក Dashboard Stats និង Recent Campaigns ដំណាលគ្នា
      const [statsRes, campaignsRes] = await Promise.allSettled([
        reportApi.getDashboardStats(),
        campaignApi.getCampaigns({ per_page: 5 }),
      ]);

      if (statsRes.status === 'fulfilled') {
        const raw = statsRes.value.data?.data || statsRes.value.data || {};
        setStats({
          total_contacts: raw.contacts?.total ?? raw.total_contacts ?? 0,
          total_campaigns: raw.campaigns?.total ?? raw.total_campaigns ?? 0,
          total_messages: raw.messages?.total ?? raw.total_messages ?? 0,
          total_sent: raw.messages?.sent ?? raw.total_sent ?? 0,
          total_delivered: raw.messages?.delivered ?? raw.total_delivered ?? 0,
          total_failed: raw.messages?.failed ?? raw.total_failed ?? 0,
          total_pending:
            (raw.messages?.pending ?? 0) +
            (raw.messages?.sending ?? 0) ||
            raw.total_pending ||
            0,
          delivery_rate: raw.delivery_rate ?? 0,
        });
      }

      if (campaignsRes.status === 'fulfilled') {
        const cData = campaignsRes.value.data?.data || campaignsRes.value.data || [];
        const cList = Array.isArray(cData) ? cData : (cData.data || []);
        setRecentCampaigns(cList.slice(0, 5));
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const totalProcessed = (stats.total_sent || 0) + (stats.total_failed || 0);
  const successRate = stats.delivery_rate > 0
    ? Number(stats.delivery_rate).toFixed(1)
    : totalProcessed > 0
      ? (((stats.total_sent || 0) / totalProcessed) * 100).toFixed(1)
      : 0;

  const getStatusConfig = (status) => {
    const configs = {
      completed: { color: 'bg-green-100 text-green-700', label: 'Completed' },
      sent: { color: 'bg-green-100 text-green-700', label: 'Sent' },
      sending: { color: 'bg-yellow-100 text-yellow-700', label: 'Sending' },
      scheduled: { color: 'bg-blue-100 text-blue-700', label: 'Scheduled' },
      failed: { color: 'bg-red-100 text-red-700', label: 'Failed' },
      cancelled: { color: 'bg-gray-100 text-gray-500', label: 'Cancelled' },
      draft: { color: 'bg-gray-100 text-gray-700', label: 'Draft' },
    };
    return configs[status] || { color: 'bg-gray-100 text-gray-700', label: status || 'Draft' };
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-primary-600 font-semibold font-khmer">
            ផ្ទាំងគ្រប់គ្រងទូទៅ (Overview)
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1 font-khmer">
            សួស្តី, {user?.name || 'Admin'}
          </h1>
          <p className="text-gray-50 mt-1 text-sm font-khmer">
            នេះជាស្ថានភាពទូទៅនៃប្រព័ន្ធផ្ញើសារ SMS របស់អ្នកនៅថ្ងៃនេះ។
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/contacts/create"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm text-gray-700 bg-white hover:bg-gray-50 border border-gray-300 font-medium rounded-lg transition-colors font-khmer shadow-sm"
          >
            <PlusIcon className="w-4 h-4 text-gray-500" />
            Add Contact
          </Link>
          <Link
            to="/campaigns/create"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm text-white bg-primary-500 hover:bg-primary-600 font-medium rounded-lg transition-colors shadow-sm font-khmer"
          >
            <ArrowTrendingUpIcon className="w-4 h-4" />
            New Campaign
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="សរុប Contacts"
          value={stats.total_contacts.toLocaleString()}
          icon={UsersIcon}
          iconColor="text-blue-500"
          bgColor="bg-blue-50"
          linkTo="/contacts"
        />
        <StatCard
          title="សរុប Campaigns"
          value={stats.total_campaigns.toLocaleString()}
          icon={ChatBubbleLeftRightIcon}
          iconColor="text-purple-500"
          bgColor="bg-purple-50"
          linkTo="/campaigns"
        />
        <StatCard
          title="ផ្ញើជោគជ័យ"
          value={stats.total_sent.toLocaleString()}
          icon={CheckCircleIcon}
          iconColor="text-green-500"
          bgColor="bg-green-50"
          linkTo="/messages"
        />
        <StatCard
          title="បរាជ័យ"
          value={stats.total_failed.toLocaleString()}
          icon={XCircleIcon}
          iconColor="text-red-500"
          bgColor="bg-red-50"
          linkTo="/reports"
        />
        <StatCard
          title="កំពុងរង់ចាំ"
          value={stats.total_pending.toLocaleString()}
          icon={ClockIcon}
          iconColor="text-amber-500"
          bgColor="bg-amber-50"
          linkTo="/messages"
        />
      </div>

      {/* Success Rate & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Success Rate Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 font-khmer">
                អត្រាជោគជ័យ (Delivery Rate)
              </h3>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-khmer">
                ប្រសិទ្ធភាព
              </span>
            </div>

            <div className="flex items-baseline gap-3 my-4">
              <p className="text-4xl font-extrabold text-green-600 font-mono">
                {successRate}%
              </p>
              <span className="text-xs text-gray-500 font-khmer">
                នៃសារដែលបានបញ្ជូន
              </span>
            </div>

            <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-500 to-green-600 h-3 rounded-full transition-all duration-1000"
                style={{ width: `${Math.min(100, Math.max(0, Number(successRate)))}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-5 mt-6 border-t border-gray-100 text-xs font-khmer">
            <div className="p-3 bg-gray-50 rounded-lg">
              <span className="block text-gray-500 mb-1">ផ្ញើជោគជ័យ</span>
              <strong className="text-base text-gray-900 font-mono">
                {stats.total_sent.toLocaleString()}
              </strong>
            </div>
            <div className="p-3 bg-red-50/50 rounded-lg">
              <span className="block text-gray-500 mb-1">បរាជ័យ</span>
              <strong className="text-base text-red-600 font-mono">
                {stats.total_failed.toLocaleString()}
              </strong>
            </div>
          </div>
        </div>

        {/* Recent Campaigns Table */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 font-khmer">
                  Campaign ថ្មីៗចំនួន ៥
                </h3>
                <p className="text-xs text-gray-500 font-khmer mt-0.5">
                  យុទ្ធនាការផ្ញើសារចុងក្រោយបំផុត
                </p>
              </div>
              <Link
                to="/campaigns"
                className="text-sm text-primary-600 hover:text-primary-700 font-medium font-khmer"
              >
                មើលទាំងអស់ →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs font-semibold text-gray-500 uppercase border-b border-gray-100">
                    <th className="pb-3 font-khmer">ឈ្មោះយុទ្ធនាការ</th>
                    <th className="pb-3 font-khmer">ស្ថានភាព</th>
                    <th className="pb-3 font-khmer">ដំណើរការ</th>
                    <th className="pb-3 text-right font-khmer">សកម្មភាព</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentCampaigns.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="py-8 text-center text-gray-400 font-khmer">
                        មិនទាន់មាន Campaign នៅឡើយទេ
                      </td>
                    </tr>
                  ) : (
                    recentCampaigns.map((c) => {
                      const statusCfg = getStatusConfig(c.status);
                      const total = c.total_contacts || c.contacts_count || c.total_recipients || 0;
                      const sent = c.sent_count || 0;
                      const percent = total > 0 ? Math.min(100, Math.round((sent / total) * 100)) : 0;

                      return (
                        <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                          <td className="py-3">
                            <div className="font-medium text-gray-900 font-khmer truncate max-w-xs">
                              {c.name}
                            </div>
                            <div className="text-xs text-gray-400 font-mono">
                              {c.created_at ? new Date(c.created_at).toLocaleDateString('km-KH') : ''}
                            </div>
                          </td>
                          <td className="py-3">
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusCfg.color} font-khmer`}>
                              {statusCfg.label}
                            </span>
                          </td>
                          <td className="py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-24 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                                <div
                                  className="bg-primary-500 h-1.5 rounded-full"
                                  style={{ width: `${percent}%` }}
                                />
                              </div>
                              <span className="text-xs text-gray-600 font-mono">
                                {sent}/{total} ({percent}%)
                              </span>
                            </div>
                          </td>
                          <td className="py-3 text-right">
                            <Link
                              to={`/campaigns/${c.id}`}
                              className="text-xs text-primary-600 hover:text-primary-700 font-medium font-khmer underline"
                            >
                              លម្អិត
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-base font-semibold text-gray-900 font-khmer mb-4">
          ផ្លូវកាត់សកម្មភាពរហ័ស (Quick Actions)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/campaigns/create"
            className="flex items-center gap-3 p-3.5 rounded-xl border border-gray-100 hover:border-primary-300 hover:bg-primary-50/40 transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-orange-100 text-primary-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <ArrowTrendingUpIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900 font-khmer">បង្កើត Campaign</p>
              <p className="text-xs text-gray-500 font-khmer">ផ្ញើសារថ្មីទៅកាន់ Contacts</p>
            </div>
          </Link>

          <Link
            to="/contacts/create"
            className="flex items-center gap-3 p-3.5 rounded-xl border border-gray-100 hover:border-blue-300 hover:bg-blue-50/40 transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <UsersIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900 font-khmer">បន្ថែម Contact</p>
              <p className="text-xs text-gray-500 font-khmer">បញ្ចូលលេខទូរស័ព្ទថ្មី</p>
            </div>
          </Link>

          <Link
            to="/contacts/import"
            className="flex items-center gap-3 p-3.5 rounded-xl border border-gray-100 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <ArrowUpTrayIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900 font-khmer">Import Contacts</p>
              <p className="text-xs text-gray-500 font-khmer">នាំចូលតាម Excel ឬ CSV</p>
            </div>
          </Link>

          <Link
            to="/reports"
            className="flex items-center gap-3 p-3.5 rounded-xl border border-gray-100 hover:border-emerald-300 hover:bg-emerald-50/40 transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <DocumentChartBarIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900 font-khmer">របាយការណ៍</p>
              <p className="text-xs text-gray-500 font-khmer">ពិនិត្យស្ថិតិ និង Export</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, iconColor, bgColor, linkTo }) {
  const content = (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md hover:border-gray-300 transition-all cursor-pointer">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs sm:text-sm font-medium text-gray-600 font-khmer">{title}</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2 font-mono">{value}</p>
        </div>
        <div className={`w-11 h-11 rounded-xl ${bgColor} flex items-center justify-center shrink-0`}>
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>
      </div>
    </div>
  );

  if (linkTo) {
    return <Link to={linkTo} className="block">{content}</Link>;
  }

  return content;
}
