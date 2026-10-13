import { CheckIcon, UsersIcon, ChatBubbleLeftIcon, EyeIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';

export default function CampaignStepper({ currentStep }) {
  const steps = [
    { num: 1, label: 'Select Recipients', icon: UsersIcon },
    { num: 2, label: 'Write Message', icon: ChatBubbleLeftIcon },
    { num: 3, label: 'Review', icon: EyeIcon },
    { num: 4, label: 'Send', icon: PaperAirplaneIcon },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isActive = currentStep === step.num;
          const isCompleted = currentStep > step.num;

          return (
            <div key={step.num} className="flex items-center flex-1">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                    isCompleted
                      ? 'bg-green-500 text-white'
                      : isActive
                      ? 'bg-primary-500 text-white ring-4 ring-primary-100'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {isCompleted ? (
                    <CheckIcon className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>
                <div className="hidden sm:block">
                  <p className={`text-sm font-medium ${isActive ? 'text-gray-900' : 'text-gray-500'}`}>
                    Step {step.num}
                  </p>
                  <p className={`text-xs ${isActive ? 'text-primary-600 font-medium' : 'text-gray-500'}`}>
                    {step.label}
                  </p>
                </div>
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-4 transition-all ${
                    currentStep > step.num ? 'bg-green-500' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}