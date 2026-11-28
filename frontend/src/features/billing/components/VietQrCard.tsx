import { Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/shared/components/ui';
import { formatVnd } from '@/shared/utils';

interface VietQrCardProps {
  vietQr: {
    bankBin: string;
    accountNo: string;
    accountName: string;
    amount: number;
    addInfo: string;
    qrUrl: string;
  };
}

export const VietQrCard = ({ vietQr }: VietQrCardProps) => {
  const copy = (value: string, label: string) => {
    navigator.clipboard.writeText(value);
    toast.success(`Đã sao chép ${label}`);
  };

  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-3">
      <h3 className="text-sm font-semibold text-blue-900">
        Chuyển khoản nhanh qua VietQR
      </h3>
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <img
          src={vietQr.qrUrl}
          alt="Mã VietQR thanh toán"
          className="h-44 w-44 rounded-lg border border-white bg-white p-1 shadow-sm"
        />
        <div className="flex-1 space-y-2 text-xs text-slate-700">
          <div>
            <span className="text-slate-500">Chủ tài khoản:</span>{' '}
            <strong>{vietQr.accountName}</strong>
          </div>
          <div className="flex items-center gap-2">
            <span>
              <span className="text-slate-500">Số tài khoản:</span>{' '}
              <strong>{vietQr.accountNo}</strong>
            </span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => copy(vietQr.accountNo, 'số tài khoản')}
            >
              <Copy className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div>
            <span className="text-slate-500">Số tiền:</span>{' '}
            <strong className="text-blue-700">
              {formatVnd(vietQr.amount)}
            </strong>
          </div>
          <div className="flex items-center gap-2">
            <span>
              <span className="text-slate-500">Nội dung CK:</span>{' '}
              <strong>{vietQr.addInfo}</strong>
            </span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => copy(vietQr.addInfo, 'nội dung chuyển khoản')}
            >
              <Copy className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
