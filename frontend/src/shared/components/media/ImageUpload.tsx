import { useId, useRef, useState } from 'react';
import { ImagePlus, LoaderCircle, Upload } from 'lucide-react';

interface ImageUploadProps {
  label: string;
  multiple?: boolean;
  busy?: boolean;
  onSelect: (files: File[]) => void;
}

export const ImageUpload = ({ label, multiple = false, busy = false, onSelect }: ImageUploadProps) => {
  const input = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const [error, setError] = useState('');
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-800"><ImagePlus className="h-5 w-5" aria-hidden="true" /></div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900">{label}</p>
          <p id={hintId} className="mt-1 text-xs leading-5 text-slate-600">JPEG, PNG hoặc WebP · Tối đa 5 MB/ảnh. Ảnh tự lưu sau khi chọn.</p>
        </div>
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} className="hidden" disabled={busy}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = '';
          if (!files.length) return;
          if (files.some(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024)) {
            setError('Chọn ảnh JPEG, PNG hoặc WebP, mỗi ảnh không quá 5 MB.');
            return;
          }
          setError('');
          onSelect(files);
        }} />
      <button type="button" disabled={busy} onClick={() => input.current?.click()} aria-describedby={hintId}
        className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-wait disabled:opacity-60">
        {busy ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
        {busy ? 'Đang tải ảnh lên…' : label}
      </button>
      {busy && <p role="status" className="mt-2 text-xs text-slate-600">Vui lòng đợi tải ảnh hoàn tất.</p>}
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
};
