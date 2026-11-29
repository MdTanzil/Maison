'use client';

import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';

export type UploadKind = 'products' | 'categories' | 'brands';

export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif';

export async function uploadImageFile(file: File, kind: UploadKind): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('kind', kind);
  const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
  const data: { url?: string; error?: string } = await res.json().catch(() => ({}));
  if (!res.ok) {
    // Surface the server's own message (e.g. the live-site notice that file
    // upload is local-only) instead of a generic failure.
    throw new Error(data?.error || `Image upload failed (HTTP ${res.status})`);
  }
  if (!data.url) {
    throw new Error('Image upload failed');
  }
  return data.url;
}

export function ImageUploadField({
  kind,
  label,
  value,
  onChange,
}: {
  kind: UploadKind;
  label: string;
  value: string;
  onChange: (next: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      onChange(await uploadImageFile(file, kind));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className="block font-medium text-[#2F4156] mb-1">{label}</label>
      {value && (
        <div className="relative mb-2 h-20 w-20 overflow-hidden rounded-lg border border-[#E8E0D9] bg-[#F5F1EE]">
          <img src={value} alt={label} className="h-full w-full object-cover" />
          <button
            type="button"
            title="Remove image"
            onClick={() => onChange('')}
            className="absolute bottom-1 right-1 rounded-full bg-white/90 p-1 text-rose-600 shadow hover:bg-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      <input
        type="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste an image URL, e.g. https://…"
        className="w-full rounded-xl border border-[#E8E0D9] bg-[#F5F1EE] px-3.5 py-2"
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => fileRef.current?.click()}
        className="mt-2 inline-flex items-center gap-2 rounded-xl border border-[#E8E0D9] bg-white px-3 py-2 font-semibold text-[#2F4156] hover:bg-[#F5F1EE] disabled:opacity-60"
      >
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ImagePlus className="h-4 w-4" />
        )}
        {uploading ? 'Uploading…' : 'Upload image from computer'}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept={IMAGE_ACCEPT}
        onChange={(e) => {
          void handleFile(e.target.files);
          e.target.value = '';
        }}
        className="hidden"
      />
      <p className="mt-1 text-[#52606D]">JPEG, PNG, WebP or GIF, up to 5MB.</p>
      {error && <p className="mt-1 font-medium text-rose-600">{error}</p>}
    </div>
  );
}

