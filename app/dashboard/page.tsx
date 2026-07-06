import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import { Plus, LogOut, Calendar, Milestone, Clock, Trash2, Edit3, Image as ImageIcon } from 'lucide-react';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

// Server Action สำหรับการลบข้อมูล (Delete Run)
async function deleteRun(formData: FormData) {
  'use server';
  const id = formData.get('id') as string;
  const imagePath = formData.get('imagePath') as string;
  const supabase = await createClient();

  if (!id) return;

  // 1. ถ้ามีรูปให้ลบรูปภาพใน Storage ก่อน
  if (imagePath) {
    await supabase.storage.from('run-images').remove([imagePath]);
  }

  // 2. ลบแถวข้อมูลใน Database
  const { error } = await supabase.from('runs').delete().eq('id', id);
  if (error) {
    throw new Error(error.message);
  }

  revalidatePath('/dashboard');
}

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // ดึงข้อมูลการวิ่งทั้งหมดของผู้ใช้คนนี้ เรียงตามวันที่วิ่งล่าสุด
  const { data: runs, error } = await supabase
    .from('runs')
    .select('*')
    .order('run_date', { ascending: false });

  if (error) {
    console.error(error.message);
  }

  // คำนวณผลรวมสถิติ
  const totalDistance = runs?.reduce((acc, run) => acc + Number(run.distance), 0) || 0;
  const totalRuns = runs?.length || 0;

  return (
    <div className="flex-1 bg-slate-950 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-8 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Runner Dashboard</h1>
            <p className="text-slate-400 text-sm mt-1">Logged in as: {user.email}</p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Link
              href="/dashboard/runs/new"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2.5 rounded-xl transition duration-150"
            >
              <Plus size={18} />
              Log New Run
            </Link>
            <form action="/api/auth/signout" method="POST" className="flex-1 sm:flex-initial">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold px-4 py-2.5 rounded-xl transition duration-150 cursor-pointer"
              >
                <LogOut size={18} />
                Sign Out
              </button>
            </form>
          </div>
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="text-sm font-medium text-slate-400 uppercase tracking-wider">Total Distance</div>
            <div className="text-4xl font-black text-white mt-2 flex items-baseline gap-2">
              <span className="text-orange-500">{totalDistance.toFixed(2)}</span>
              <span className="text-lg font-normal text-slate-500">KM</span>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="text-sm font-medium text-slate-400 uppercase tracking-wider">Total Sessions</div>
            <div className="text-4xl font-black text-white mt-2 flex items-baseline gap-2">
              <span className="text-orange-500">{totalRuns}</span>
              <span className="text-lg font-normal text-slate-500">Runs</span>
            </div>
          </div>
        </div>

        {/* History Log List */}
        <h2 className="text-xl font-bold text-white mb-4">Activity History Log</h2>
        {!runs || runs.length === 0 ? (
          <div className="bg-slate-900/40 border border-dashed border-slate-800 text-center p-12 rounded-2xl">
            <p className="text-slate-500 mb-4">No logged running sessions found. Ready to take your first run?</p>
            <Link href="/dashboard/runs/new" className="text-orange-500 hover:underline text-sm font-semibold">
              Create a record now &rarr;
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {runs.map((run) => {
              // ดึงรูป Public URL จาก Supabase Storage
              const imageUrl = run.image_path
                ? supabase.storage.from('run-images').getPublicUrl(run.image_path).data.publicUrl
                : null;

              return (
                <div key={run.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between">
                  <div>
                    {imageUrl && (
                      <div className="relative h-48 w-full bg-slate-950 border-b border-slate-800">
                        <img
                          src={imageUrl}
                          alt="Run Record Photo"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex justify-between items-start gap-2 mb-4">
                        <div className="flex items-center gap-2 text-slate-400 text-xs">
                          <Calendar size={14} />
                          {new Date(run.run_date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </div>
                        {run.image_path && <span className="text-orange-400 bg-orange-500/10 p-1 rounded-md" title="Has attached file"><ImageIcon size={14}/></span>}
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="flex items-center gap-2.5">
                          <Milestone className="text-slate-500" size={18} />
                          <div>
                            <div className="text-xs text-slate-500">Distance</div>
                            <div className="text-lg font-bold text-white">{run.distance} KM</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <Clock className="text-slate-500" size={18} />
                          <div>
                            <div className="text-xs text-slate-500">Duration</div>
                            <div className="text-lg font-bold text-white">
                              {Math.floor(run.duration / 60)}m {run.duration % 60}s
                            </div>
                          </div>
                        </div>
                      </div>

                      {run.notes && (
                        <p className="text-sm text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-800 mt-2 line-clamp-3">
                          {run.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="px-6 py-4 bg-slate-950/60 border-t border-slate-800 flex items-center justify-end gap-3">
                    <Link
                      href={`/dashboard/runs/${run.id}/edit`}
                      className="inline-flex items-center justify-center p-2 text-slate-400 hover:text-white bg-slate-900 border border-slate-800 rounded-lg transition duration-150"
                      title="Edit Run"
                    >
                      <Edit3 size={16} />
                    </Link>
                    <form action={deleteRun}>
                      <input type="hidden" name="id" value={run.id} />
                      <input type="hidden" name="imagePath" value={run.image_path || ''} />
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center p-2 text-red-500 hover:text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg transition duration-150 cursor-pointer"
                        title="Delete Run"
                      >
                        <Trash2 size={16} />
                      </button>
                    </form>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}