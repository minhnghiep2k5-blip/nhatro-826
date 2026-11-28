import { useState } from 'react';
import { toast } from 'sonner';
import { axiosClient } from '@/shared/lib/axios';
import { getErrorMessage } from '@/shared/utils';

export function useBlobDownload() {
  const [isDownloading, setIsDownloading] = useState(false);

  const download = async (url: string, filename: string) => {
    setIsDownloading(true);
    try {
      const res = await axiosClient.get<Blob>(url, { responseType: 'blob' });
      const blobUrl = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDownloading(false);
    }
  };

  return { download, isDownloading };
}
