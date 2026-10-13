import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  UserGroupIcon,
  MegaphoneIcon,
  ChatBubbleLeftRightIcon,
  PaperAirplaneIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";

import { reportApi } from "../../../services/reportApi";

export default function ReportsDashboardPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = async () => {
    try {
      setLoading(true);

      const response = await reportApi.getDashboard();

      const payload = response?.data;
      const data = payload?.data || payload;

      setReport(data);
    } catch (error) {
      console.error("Failed to fetch dashboard report:", error);

      toast.error(
        error.response?.data?.message ||
          "មិនអាចទាញយក Reports បានទេ"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const getNumber = (...values) => {
    for (const value of values) {
      if (value !== undefined && value !== null) {
        return Number(value) || 0;
      }
    }

    return 0;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
        <h2 className="text-xl font-semibold text-gray-900">
          មិនមាន Report Data
        </h2>

        <button
          type="button"
          onClick={fetchReport}
          className="mt-4 px-4 py-2 bg-primary-500 text-white rounded-lg"
        >
          Retry
        </button>
      </div>
    );
  }

  const contacts = getNumber(
    report.contacts?.total,
    report.total_contacts,
    report.contacts_count
  );
  
  const campaigns = getNumber(
    report.campaigns?.total,
    report.total_campaigns,
    report.campaigns_count
  );
  
  const messages = getNumber(
    report.messages?.total,
    report.total_messages,
    report.messages_count
  );
  
  const sent = getNumber(
    report.messages?.sent,
    report.sent,
    report.sent_messages,
    report.sent_count
  );
  
  const pending = getNumber(
    report.messages?.pending,
    report.pending,
    report.pending_messages,
    report.pending_count
  );
  
  const delivered = getNumber(
    report.messages?.delivered,
    report.delivered,
    report.delivered_messages,
    report.delivered_count
  );
  
  const failed = getNumber(
    report.messages?.delivery_failed,
    report.delivery_failed,
    report.delivery_failed_messages,
    report.delivery_failed_count,
    report.messages?.failed,
    report.failed,
    report.failed_messages,
    report.failed_count
  );
  
  const deliveryRate = getNumber(
    report.delivery_rate,
    report.deliveryRate
  );

  const cards = [
    {
      title: "Contacts",
      value: contacts,
      icon: UserGroupIcon,
      className: "bg-blue-100 text-blue-600",
    },
    {
      title: "Campaigns",
      value: campaigns,
      icon: MegaphoneIcon,
      className: "bg-purple-100 text-purple-600",
    },
    {
      title: "Messages",
      value: messages,
      icon: ChatBubbleLeftRightIcon,
      className: "bg-indigo-100 text-indigo-600",
    },
    {
      title: "Sent",
      value: sent,
      icon: PaperAirplaneIcon,
      className: "bg-cyan-100 text-cyan-600",
    },
    {
      title: "Delivered",
      value: delivered,
      icon: CheckCircleIcon,
      className: "bg-green-100 text-green-600",
    },
    {
      title: "Failed",
      value: failed,
      icon: XCircleIcon,
      className: "bg-red-100 text-red-600",
    },
    {
      title: "Pending",
      value: pending,
      icon: ClockIcon,
      className: "bg-yellow-100 text-yellow-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Reports Dashboard
          </h1>

          <p className="text-gray-500 mt-1">
            ស្ថិតិ និងរបាយការណ៍ SMS
          </p>
        </div>

        <button
          type="button"
          onClick={fetchReport}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
        >
          <ArrowPathIcon className="w-5 h-5" />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {card.title}
                  </p>

                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {card.value}
                  </p>
                </div>

                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.className}`}
                >
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Delivery Rate */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Delivery Rate
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              អត្រា SMS ដែលបាន Delivered
            </p>
          </div>

          <p className="text-3xl font-bold text-green-600">
            {deliveryRate}%
          </p>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-green-500 h-3 rounded-full transition-all"
            style={{
              width: `${Math.min(
                100,
                Math.max(0, deliveryRate)
              )}%`,
            }}
          />
        </div>
      </div>

      {/* SMS Summary */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-5">
          SMS Summary
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-500">
              Total
            </p>

            <p className="text-2xl font-bold text-gray-900 mt-1">
              {messages}
            </p>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-sm text-green-700">
              Delivered
            </p>

            <p className="text-2xl font-bold text-green-700 mt-1">
              {delivered}
            </p>
          </div>

          <div className="bg-red-50 rounded-lg p-4">
            <p className="text-sm text-red-700">
              Failed
            </p>

            <p className="text-2xl font-bold text-red-700 mt-1">
              {failed}
            </p>
          </div>

          <div className="bg-yellow-50 rounded-lg p-4">
            <p className="text-sm text-yellow-700">
              Pending
            </p>

            <p className="text-2xl font-bold text-yellow-700 mt-1">
              {pending}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}