import Link from 'next/link';
import { Activity, Flame, Trophy, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex-1 flex flex-col justify-center items-center px-4 bg-linear-to-br from-slate-900 via-slate-800 to-orange-950/20">
      <div className="text-center max-w-3xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-orange-500/10 border border-orange-500/20 rounded-full text-orange-400 text-sm font-medium mb-4">
          <Activity size={16} />
          <span>Track Every Single Kilometer</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white">
          Elevate Your Run With <span className="text-orange-500">Runner Tracker</span>
        </h1>
        
        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto">
          Log your activities, store your running achievements, and keep track of your progress with an enterprise-grade highly secured system.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6">
          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3.5 rounded-xl transition duration-200 shadow-lg shadow-orange-500/20"
          >
            Start Tracking Free
            <ArrowRight size={18} />
          </Link>
          <Link
            href="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold px-8 py-3.5 rounded-xl transition duration-200"
          >
            Create an Account
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full mt-20 border-t border-slate-800 pt-12">
        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl">
          <div className="p-3 bg-orange-500/10 rounded-xl text-orange-500 w-fit mb-4">
            <Activity size={24} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Detailed Log Metrics</h3>
          <p className="text-slate-400 text-sm">Log your exact running duration, distance split, and manage historical runs seamlessly.</p>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl">
          <div className="p-3 bg-orange-500/10 rounded-xl text-orange-500 w-fit mb-4">
            <Flame size={24} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Cloud Photo Storage</h3>
          <p className="text-slate-400 text-sm">Upload proof of runs, scenery pictures, or treadmill dashboard records directly to the cloud storage.</p>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl">
          <div className="p-3 bg-orange-500/10 rounded-xl text-orange-500 w-fit mb-4">
            <Trophy size={24} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Row-Level Security</h3>
          <p className="text-slate-400 text-sm">Rest assured that your tracking location, habits, and profile data are protected under strict RLS protocols.</p>
        </div>
      </div>
    </div>
  );
}