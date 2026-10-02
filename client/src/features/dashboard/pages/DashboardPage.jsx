import {
  UsersIcon,
  CheckCircleIcon,
  ArrowTrendingUpIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../../store/useAuthStore'; // ✅ ត្រូវបរាកដថាមាន line នេះ

export default function DashboardPage() {
  // ✅ ត្រូវប្រាកដថាមាន line នេះ
  const { user } = useAuthStore();
  
  // Mock data - will replace with API data
  const stats = {
    totalContacts: 1248,
    messagesSent: 11980,
    deliveryRate: 93.3,
    failedMessages: 146,
    monthlyUsage: 12840,
    monthlyLimit: 20000,
  };

  const recentCampaigns = [
    {
      id: 1,
      name: 'September promotion',
      campaignId: '#0001',
      status: 'sending',
      recipients: 320,
      sent: 298,
      date: 'Sep 13',
    },
    {
      id: 2,
      name: 'Customer appreciation',
      campaignId: '#0002',
      status: 'completed',
      recipients: 850,
      sent: 820,
      date: 'Sep 11',
    },
    {
      id: 3,
      name: 'New product announcement',
      campaignId: '#0003',
      status: 'draft',
      recipients: 0,
      sent: 0,
      date: 'Sep 10',
    },
  ];

  const getStatusColor = (status) => {
    const colors = {
      sending: 'bg-warning text-warning',
      completed: 'bg-success text-success',
      draft: 'bg-gray-400 text-gray-400',
      failed: 'bg-danger text-danger',
    };
    return colors[status] || 'bg-gray-400 text-gray-400';
  };

  const getStatusLabel = (status) => {
    const labels = {
      sending: 'Sending',
      completed: 'Completed',
      draft: 'Draft',
      failed: 'Failed',
    };
    return labels[status] || status;
  };

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 uppercase tracking-wide">
            Campaign Control Center
          </p>
          <h2 className="text-3xl font-bold text-gray-900 mt-1">
            Good morning, {user?.name || 'Sokha'}. {/* ✅ ត្រង់នេះប្រើ user?.name */}
          </h2>
          <p className="text-gray-500 mt-1">
            Here is what is happening across your messaging workspace.
          </p>
        </div>
        <Link
          to="/campaigns/create"
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-lg transition-colors shadow-lg shadow-primary-500/30"
        >
          <ArrowTrendingUpIcon className="w-5 h-5" />
          New campaign
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total contacts"
          value={stats.totalContacts.toLocaleString()}
          change="+12.8%"
          changeType="positive"
          icon={UsersIcon}
          iconColor="text-blue-500"
          bgColor="bg-blue-50"
        />
        <StatCard
          title="Messages sent"
          value={stats.messagesSent.toLocaleString()}
          change="+8.4%"
          changeType="positive"
          icon={CheckCircleIcon}
          iconColor="text-success"
          bgColor="bg-green-50"
        />
        <StatCard
          title="Delivery rate"
          value={`${stats.deliveryRate}%`}
          change="+2.1%"
          changeType="positive"
          icon={ArrowTrendingUpIcon}
          iconColor="text-primary-500"
          bgColor="bg-orange-50"
        />
        <StatCard
          title="Failed messages"
          value={stats.failedMessages.toLocaleString()}
          change="+1.6%"
          changeType="negative"
          icon={XCircleIcon}
          iconColor="text-danger"
          bgColor="bg-red-50"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Campaigns */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Recent campaigns
                </h3>
                <p className="text-sm text-gray-500 mt-0.5">
                  Track your latest SMS activity
                </p>
              </div>
              <Link
                to="/campaigns"
                className="text-primary-500 hover:text-primary-600 font-medium text-sm inline-flex items-center gap-1"
              >
                View all
                <ArrowTrendingUpIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Campaign
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Recipients
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Sent
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentCampaigns.map((campaign) => (
                  <tr key={campaign.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">
                          {campaign.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          Campaign {campaign.campaignId}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          campaign.status
                        )}`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {getStatusLabel(campaign.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {campaign.recipients}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {campaign.sent}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {campaign.date}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions & Usage */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              Quick actions
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Common tasks, one click away
            </p>
            <div className="space-y-3">
              <Link
                to="/campaigns/create"
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center group-hover:bg-orange-200 transition-colors">
                  <CheckCircleIcon className="w-5 h-5 text-primary-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Create campaign</p>
                  <p className="text-sm text-gray-500">
                    Send a message to your contacts
                  </p>
                </div>
                <ArrowTrendingUpIcon className="w-5 h-5 text-gray-400" />
              </Link>
              <Link
                to="/contacts/import"
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <UsersIcon className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Import contacts</p>
                  <p className="text-sm text-gray-500">
                    Upload a CSV or Excel file
                  </p>
                </div>
                <ArrowTrendingUpIcon className="w-5 h-5 text-gray-400" />
              </Link>
            </div>
          </div>

          {/* Monthly Usage */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-600">
                Monthly message usage
              </p>
              <p className="text-sm font-semibold text-gray-900">
                {stats.monthlyUsage.toLocaleString()} / {stats.monthlyLimit.toLocaleString()}
              </p>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary-500 h-2 rounded-full transition-all duration-500"
                style={{
                  width: `${(stats.monthlyUsage / stats.monthlyLimit) * 100}%`,
                }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {(stats.monthlyLimit - stats.monthlyUsage).toLocaleString()}{' '}
              messages remaining
            </p>
          </div>

          {/* API Status */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">API status</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  System operational
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-success"></span>
                </span>
                <span className="text-sm font-semibold text-success">
                  Operational
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({
  title,
  value,
  change,
  changeType,
  icon: Icon,
  iconColor,
  bgColor,
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          <div className="flex items-center gap-1 mt-2">
            <ArrowTrendingUpIcon
              className={`w-4 h-4 ${
                changeType === 'positive' ? 'text-success' : 'text-danger'
              }`}
            />
            <span
              className={`text-sm font-medium ${
                changeType === 'positive' ? 'text-success' : 'text-danger'
              }`}
            >
              {change}
            </span>
            <span className="text-sm text-gray-500">vs last month</span>
          </div>
        </div>
        <div className={`w-12 h-12 rounded-lg ${bgColor} flex items-center justify-center`}>
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>
      </div>
    </div>
  );
}