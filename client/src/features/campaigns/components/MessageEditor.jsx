import { useState } from 'react';
import { ChatBubbleLeftIcon, UserIcon } from '@heroicons/react/24/outline';

export default function MessageEditor({ formData, setFormData }) {
  const [showPreview, setShowPreview] = useState(true);

  const insertTag = (tag) => {
    const textarea = document.getElementById('message-textarea');
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const text = formData.message;
      const newText = text.substring(0, start) + tag + text.substring(end);
      setFormData({ ...formData, message: newText });
    }
  };

  const tags = [
    { label: '{{name}}', icon: UserIcon, desc: 'ឈ្មោះ' },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-1">Campaign Details</h2>
        <p className="text-sm text-gray-500">បំពេញឈ្មោះ Campaign និងសារ SMS</p>
      </div>

      {/* Campaign Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Campaign Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="ឧ. September Promotion"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        />
      </div>

      {/* SMS Message */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          SMS Message <span className="text-red-500">*</span>
        </label>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-2">
          {tags.map((tag) => (
            <button
              key={tag.label}
              type="button"
              onClick={() => insertTag(tag.label)}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded border border-gray-200 transition-colors"
            >
              <tag.icon className="w-3 h-3" />
              {tag.label}
              <span className="text-gray-400">({tag.desc})</span>
            </button>
          ))}
        </div>

        <div className="relative">
          <textarea
            id="message-textarea"
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Hello {{name}}, we have a special promotion for you this month. Thank you!"
            rows={6}
            maxLength={160}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none font-mono text-sm"
          />
          <div className="absolute bottom-2 right-2 text-xs text-gray-500 bg-white px-2 py-0.5 rounded">
            {formData.message.length}/160
          </div>
        </div>

        {formData.message.length > 160 && (
          <p className="text-xs text-orange-600 mt-1">
            ⚠️ សារវែងជាង 160 តួអក្សរ នឹងត្រូវចាត់ទុកជា 2 SMS
          </p>
        )}
      </div>

      {/* Preview Toggle */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-700">Message Preview</p>
        <button
          type="button"
          onClick={() => setShowPreview(!showPreview)}
          className="text-xs text-primary-600 hover:text-primary-700 font-medium"
        >
          {showPreview ? 'Hide Preview' : 'Show Preview'}
        </button>
      </div>

      {/* Message Preview */}
      {showPreview && (
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center flex-shrink-0">
              <ChatBubbleLeftIcon className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1">
              <div className="bg-white rounded-lg rounded-tl-none p-3 border border-gray-200 shadow-sm">
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {formData.message || (
                    <span className="text-gray-400 italic">សារនឹងបង្ហាញនៅទីនេះ...</span>
                  )}
                </p>
              </div>
              <p className="text-xs text-gray-400 mt-1">Preview with sample data</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}