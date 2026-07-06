import { createClient } from '@/utils/supabase/server';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import EditRunForm from './EditRunForm';

interface EditRunPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditRunPage({ params }: EditRunPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect('/login');
  }

  const { data: run, error } = await supabase
    .from('runs')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  if (error || !run) {
    notFound();
  }

  return (
    <div className="flex-1 bg-slate-950 p-6 md:p-12">
      <div className="max-w-2xl mx-auto">
        
        <Link 
          href="/dashboard" 
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-6 text-sm transition duration-150"
        >
          <ArrowLeft size={16} /> Cancel and Return
        </Link>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-white">Edit Run Session</h2>
            <p className="text-slate-400 text-sm mt-1">Modify historical telemetry or upload a replacement activity image.</p>
          </div>

          <EditRunForm run={run} />
        </div>

      </div>
    </div>
  );
}