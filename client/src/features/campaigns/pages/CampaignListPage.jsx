import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { campaignApi } from '../../../services/campaignApi';
import toast from 'react-hot-toast';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  EyeIcon,
  TrashIcon,
  PlayIcon,
  PauseIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';

export default function CampaignListPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const params = { search, filter: filter !== 'all' ? filter : null };
      const { data } = await campaignApi.getCampaigns(params);
      setCampaigns(data.data || data);
    } catch (error) {
      toast.error('មិនអាចទាញយក Campaigns បានទេ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, [search, filter]);

  const handleDelete = async (id) => {
    if (!window.confirm('តើអ្នកប្រាកដជាចង់លុប Campaign នេះមែនទេ?')) return;
    try {
      await campaignApi.deleteCampaign(id);
      toast.success('លុប Campaign ជោគជ័យ');
      fetchCampaigns();
    } catch (error) {
      toast.error('មិនអាចលុបបានទេ');
    }
  };

  const handleSend = async (id) => {
    if (!window.confirm('តើអ្នកចង់ផ្ញើ Campaign នេះឥឡូវនេះមែនទេ?')) return;
    try {
      await campaignApi.sendCampaign(id);
      toast.success('កំពុងផ្ញើ Campaign...');
      fetchCampaigns();
    } catch (error) {
      toast.error(error.response?.data?.message || 'មិនអាចផ្ញើបានទេ');
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      draft: { color: 'bg-gray-100 text-gray-700', icon: PauseIcon, label: 'Draft' },
      sending: { color: 'bg-yellow-100 text-yellow-700', icon: ArrowPathIcon, label: 'Sending' },
      completed: { color: 'bg-green-100 text-green-700', icon: CheckCircleIcon, label: 'Completed' },
      failed: { color: 'bg-red-100 text-red-700', icon: XCircleIcon, label: 'Failed' },
      cancelled: { color: 'bg-gray-100 text-gray-500', icon: XCircleIcon, label: 'Cancelled' },
    };
    return configs[status] || configs.draft;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Campaigns</h1>
          <p className="text-gray-500 mt-1">គ្រប់គ្រង SMS Campaigns របស់អ្នក</p>
        </div>
        <Link
          to="/campaigns/create"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-lg transition-colors shadow-lg shadow-primary-500/30"
        >
          <PlusIcon className="w-5 h-5" />
          New Campaign
        </Link>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="ស្វែងរក Campaign..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">ទាំងអស់</option>
            <option value="draft">Draft</option>
            <option value="sending">Sending</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      {/* Campaigns Grid */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
        </div>
      ) : campaigns.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <PlusIcon className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">មិនមាន Campaign ទេ</h3>
          <p className="text-gray-500 mb-4">ចាប់ផ្តើមបង្កើត Campaign ដំបូងរបស់អ្នក</p>
          <Link
            to="/campaigns/create"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-lg"
          >
            <PlusIcon className="w-5 h-5" />
            Create Campaign
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((campaign) => {
            const statusConfig = getStatusConfig(campaign.status);
            const StatusIcon = statusConfig.icon;
            const progress = campaign.total_recipients > 0 
              ? ((campaign.sent_count + (campaign.failed_count || 0)) / campaign.total_recipients) * 100 
              : 0;

            return (
              <div key={campaign.id} className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow overflow-hidden">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900 truncate">
                        {campaign.name}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        #{campaign.id.toString().padStart(4, '0')}
                      </p>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}>
                      <StatusIcon className="w-3.5 h-3.5" />
                      {statusConfig.label}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                    {campaign.message}
                  </p>

                  {/* Progress */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Progress</span>
                      <span>{Math.round(progress)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-500 h-2 rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-lg font-bold text-gray-900">{campaign.total_recipients || 0}</p>
                      <p className="text-xs text-gray-500">Total</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-green-600">{campaign.sent_count || 0}</p>
                      <p className="text-xs text-gray-500">Sent</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-red-600">{campaign.failed_count || 0}</p>
                      <p className="text-xs text-gray-500">Failed</p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="border-t border-gray-200 px-6 py-3 bg-gray-50 flex justify-between">
                  <Link
                    to={`/campaigns/${campaign.id}`}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium inline-flex items-center gap-1"
                  >
                    <EyeIcon className="w-4 h-4" />
                    View
                  </Link>
                  <div className="flex gap-2">
                    {campaign.status === 'draft' && (
                      <button
                        onClick={() => handleSend(campaign.id)}
                        className="text-sm text-green-600 hover:text-green-700 font-medium inline-flex items-center gap-1"
                      >
                        <PlayIcon className="w-4 h-4" />
                        Send
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(campaign.id)}
                      className="text-sm text-red-600 hover:text-red-700 font-medium inline-flex items-center gap-1"
                    >
                      <TrashIcon className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}