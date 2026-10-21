import { useState, useEffect } from 'react';
import { campaignApi } from '../../../services/campaignApi';
import { ArrowTrendingUpIcon, TrophyIcon } from '@heroicons/react/24/outline';

export default function AnalyticsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await campaignApi.getCampaigns({ per_page: 10 });
      const data = response.data.data?.data || response.data.data || [];
      
      // គណនា Delivery Rate សម្រាប់ Campaign នីមួយៗ
      const analyticsData = data.map(c => {
        const total = c.total_recipients || 0;
        const sent = c.sent_count || 0;
        const rate = total > 0 ? ((sent / total) * 100).toFixed(1) : 0;
        return { ...c, delivery_rate: parseFloat(rate) };
      }).sort((a, b) => b.delivery_rate - a.delivery_rate); // តម្រៀបតាម Rate ខ្ពស់បំផុត

      setCampaigns(analyticsData);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 font-khmer">ការវិភាគកម្រិតខ្ពស់ (Advanced Analytics)</h1>
        <p className="text-gray-500 mt-1 font-khmer">វាយតម្លៃប្រសិទ្ធភាពនៃ Campaign នីមួយៗ</p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Performing Campaigns */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-6">
              <TrophyIcon className="w-6 h-6 text-yellow-500" />
              <h3 className="text-lg font-semibold text-gray-900 font-khmer">Campaign ដែលមានប្រសិទ្ធភាពខ្ពស់បំផុត</h3>
            </div>
            <div className="space-y-4">
              {campaigns.slice(0, 5).map((c, index) => (
                <div key={c.id} className="flex items-center gap-4">
                  <span className="text-2xl font-bold text-gray-300 w-8">#{index + 1}</span>
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="font-medium text-gray-900 font-khmer">{c.name}</span>
                      <span className="text-sm font-semibold text-green-600">{c.delivery_rate}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div
                        className="bg-gradient-to-r from-primary-400 to-primary-600 h-2.5 rounded-full"
                        style={{ width: `${c.delivery_rate}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1 font-khmer">
                      ផ្ញើជោគជ័យ {c.sent_count} / {c.total_recipients}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Rate Summary */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-6">
              <ArrowTrendingUpIcon className="w-6 h-6 text-blue-500" />
              <h3 className="text-lg font-semibold text-gray-900 font-khmer">សង្ខេបអត្រាផ្ញើ (Delivery Rate Summary)</h3>
            </div>
            <div className="space-y-4">
              {campaigns.slice(0, 5).map((c) => (
                <div key={c.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900 font-khmer">{c.name}</p>
                    <p className="text-xs text-gray-500 font-khmer">បរាជ័យ: {c.failed_count || 0}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-bold ${
                      c.delivery_rate >= 90 ? 'text-green-600' : 
                      c.delivery_rate >= 70 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {c.delivery_rate}%
                    </p>
                    <p className="text-xs text-gray-500 font-khmer">Success Rate</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}