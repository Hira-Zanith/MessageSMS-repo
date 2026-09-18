import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex">
      {/* Left Side - Branding (Dark Theme) */}
      <div className="hidden lg:flex w-1/2 bg-sidebar text-white flex-col justify-between p-12 relative overflow-hidden">
        {/* Background Pattern/Gradient (Optional) */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-slate-900 to-slate-800 opacity-90 z-0"></div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-primary-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

        {/* Content */}
        <div className="relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">M</span>
            </div>
            <span className="text-2xl font-bold tracking-tight">
              Message<span className="text-primary-500">SMS</span>
            </span>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <h1 className="text-4xl font-bold leading-tight">
            Bulk SMS Management <br />
            <span className="text-primary-400">Made Simple.</span>
          </h1>
          <p className="text-slate-300 text-lg max-w-md">
            Send thousands of messages in seconds. Track delivery, manage contacts, and analyze your campaigns all in one place.
          </p>
          
          {/* Feature List */}
          <ul className="space-y-3 text-slate-300">
            <li className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-primary-500/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              </div>
              <span>Import CSV/Excel Contacts instantly</span>
            </li>
            <li className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-primary-500/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              </div>
              <span>Real-time delivery tracking</span>
            </li>
            <li className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-primary-500/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              </div>
              <span>Advanced Campaign Analytics</span>
            </li>
          </ul>
        </div>

        <div className="relative z-10 text-sm text-slate-400">
          © 2026 MessageSMS. All rights reserved.
        </div>
      </div>

      {/* Right Side - Form (Light Theme) */}
      <div className="w-full lg:w-1/2 bg-gray-50 flex items-center justify-center p-8 sm:p-12">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  );
}