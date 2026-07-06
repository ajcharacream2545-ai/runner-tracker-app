'use client';

import React, { useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { Save, Loader2, Milestone, Clock, Calendar, FileText, Image as ImageIcon } from 'lucide-react';

interface EditRunFormProps {
  run: {
    id: string;
    distance: number;
    duration: number;
    run_date: string;
    notes: string | null;
    image_path: string | null;
  };
}

export default function EditRunForm({ run }: EditRunFormProps) {
  const [distance, setDistance] = useState(run.distance.toString());
  const [durationMinutes, setDurationMinutes] = useState(Math.floor(run.duration / 60).toString());
  const [durationSeconds, setDurationSeconds] = useState((run.duration % 60).toString());
  const [runDate, setRunDate] = useState(new Date(run.run_date).toISOString().split('T')[0]);
  const [notes, setNotes] = useState(run.notes || '');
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
      let imagePath = run.image_path;

      if (imageFile) {
        if (run.image_path) {
          await supabase.storage.from('run-images').remove([run.image_path]);
        }

        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
          throw new Error('User authentication session has expired.');
        }

        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('run-images')
          .upload(fileName, imageFile, {
            cacheControl: '3600',
            upsert: true
          });

        if (uploadError) throw uploadError;
        imagePath = uploadData.path;
      }

      const totalSeconds = (parseInt(durationMinutes, 10) * 60) + (parseInt(durationSeconds, 10) || 0);

      const { error: updateError } = await supabase
        .from('runs')
        .update({
          distance: parseFloat(distance),
          duration: totalSeconds,
          run_date: new Date(runDate).toISOString(),
          notes: notes || null,
          image_path: imagePath
        })
        .eq('id', run.id);

      if (updateError) throw updateError;

      router.push('/dashboard');
      router.refresh();

    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('An unexpected system error occurred while updating records.');
      }
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-4 rounded-xl">
          {errorMsg}
        </div>
      )}

      <div>
        <label className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
          <Milestone size={16} className="text-orange-500" /> Distance (KM)
        </label>
        <input
          type="number"
          step="0.01"
          min="0.01"
          required
          value={distance}
          onChange={(e) => setDistance(e.target.value)}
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
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 transition duration-150"
            />
            <span className="text-xs text-slate-500 mt-1 block">Seconds</span>
          </div>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
          <Calendar size={16} className="text-orange-500" /> Date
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
          <ImageIcon size={16} className="text-orange-500" /> Replace Photo (Leave empty to keep existing)
        </label>
        {/* แก้ไขคลาสบริเวณนี้: เอา border และ border-slate-800 ที่ซ้ำออก เหลือแค่ border-2 border-dashed border-slate-700 */}
        <div className="bg-slate-950 rounded-xl p-4 flex flex-col items-center justify-center border-2 border-dashed border-slate-700">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-orange-500/10 file:text-orange-400 file:cursor-pointer"
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
          <FileText size={16} className="text-orange-500" /> Notes
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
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
            <Loader2 className="animate-spin" size={18} /> Updating Records...
          </>
        ) : (
          <>
            <Save size={18} /> Update Session Data
          </>
        )}
      </button>
    </form>
  );
}