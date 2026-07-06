'use client';

import React, { useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Loader2, Milestone, Clock, Calendar, FileText, Image as ImageIcon } from 'lucide-react';
import Link from 'next/link';

export default function NewRunPage() {
  const [distance, setDistance] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('');
  const [durationSeconds, setDurationSeconds] = useState('');
  const [runDate, setRunDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const router = useRouter();
  const supabase = createClient();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error('User authentication state is invalid. Please log in again.');
      }

      let imagePath: string | null = null;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('run-images')
          .upload(fileName, imageFile, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) {
          throw new Error(`Storage Upload Error: ${uploadError.message}`);
        }

        imagePath = uploadData.path;
      }

      const totalSeconds = (parseInt(durationMinutes, 10) * 60) + (parseInt(durationSeconds, 10) || 0);

      const { error: insertError } = await supabase.from('runs').insert({
        user_id: user.id,
        distance: parseFloat(distance),
        duration: totalSeconds,
        run_date: new Date(runDate).toISOString(),
        notes: notes || null,
        image_path: imagePath
      });

      if (insertError) {
        throw new Error(`Database Insert Error: ${insertError.message}`);
      }

      router.push('/dashboard');
      router.refresh();

    } catch (err: unknown) {
      // แก้ไขปัญหา Unexpected any โดยเปลี่ยนเป็น unknown และแยกแยะ instance
      if (err instanceof Error) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('An unexpected error occurred while saving.');
      }
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 bg-slate-950 p-6 md:p-12">
      <div className="max-w-2xl mx-auto">
        
        <Link 
          href="/dashboard" 
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-6 text-sm transition duration-150"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-white">Log a New Running Activity</h2>
            <p className="text-slate-400 text-sm mt-1">Fill out your metric parameters to update your workout timeline.</p>
          </div>

          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-4 rounded-xl mb-6">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* นำ 'block' ออก เหลือแค่ 'flex' เพื่อแก้ cssConflict ทั้งหมดตามที่เตือนในรูปภาพ */}
            <div>
              <label className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                <Milestone size={16} className="text-orange-500" /> Distance (Kilometers)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={distance}
                onChange={(e) => setDistance(e.target.value)}
                placeholder="0.00"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 transition duration-150"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                <Clock size={16} className="text-orange-500" /> Duration Time
              </label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <input
                    type="number"
                    min="0"
                    required
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    placeholder="Minutes"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 transition duration-150"
                  />
                  <span className="text-xs text-slate-500 mt-1 block">Minutes</span>
                </div>
                <div>
                  <input
                    type="number"
                    min="0"
                    max="59"
                    value={durationSeconds}
                    onChange={(e) => setDurationSeconds(e.target.value)}
                    placeholder="Seconds"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 transition duration-150"
                  />
                  <span className="text-xs text-slate-500 mt-1 block">Seconds (Optional)</span>
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                <Calendar size={16} className="text-orange-500" /> Activity Date
              </label>
              <input
                type="date"
                required
                value={runDate}
                onChange={(e) => setRunDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 transition duration-150"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                <ImageIcon size={16} className="text-orange-500" /> Upload Activity Photo
              </label>
              <div className="bg-slate-950 rounded-xl p-4 flex flex-col items-center justify-center border-2 border-dashed border-slate-700">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-orange-500/10 file:text-orange-400 file:cursor-pointer hover:file:bg-orange-500/20"
                />
                <p className="text-xs text-slate-500 mt-2">Supports JPG, PNG, WEBP files up to 5MB</p>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                <FileText size={16} className="text-orange-500" /> Notes / Reflections
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="How did the run feel? Track your route description or physical state here..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 transition duration-150 resize-none"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-slate-800 text-white font-semibold py-3.5 rounded-xl transition duration-150 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={18} /> Saving Record Data...
                </>
              ) : (
                <>
                  <Save size={18} /> Save Run Record
                </>
              )}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}