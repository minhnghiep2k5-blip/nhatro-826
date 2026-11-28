import { useEffect, useState } from 'react';
import { axiosClient } from '@/shared/lib/axios';

interface PrivateImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const PrivateImage = ({
  src,
  alt,
  className = 'h-40 w-full rounded-lg object-cover',
}: PrivateImageProps) => {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;

    axiosClient
      .get<Blob>(src, { responseType: 'blob' })
      .then((res) => {
        if (!active) return;
        createdUrl = URL.createObjectURL(res.data);
        setObjectUrl(createdUrl);
        setFailed(false);
      })
      .catch(() => {
        if (!active) return;
        setFailed(true);
      });

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [src]);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-100 text-xs text-slate-400 ${className}`}
      >
        Không tải được ảnh
      </div>
    );
  }

  if (!objectUrl) {
    return <div className={`animate-pulse bg-slate-200 ${className}`} />;
  }

  return <img src={objectUrl} alt={alt} className={className} />;
};
