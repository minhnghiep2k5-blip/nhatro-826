export interface VietQrParams {
  bankBin: string;
  accountNo: string;
  accountName: string;
  amount: number;
  addInfo: string;
  template?: 'compact' | 'compact2' | 'qr_only' | 'print';
}

export function buildVietQrUrl(params: VietQrParams): string {
  const {
    bankBin,
    accountNo,
    accountName,
    amount,
    addInfo,
    template = 'compact2',
  } = params;
  const query = new URLSearchParams({
    amount: String(Math.max(0, Math.round(amount))),
    addInfo,
    accountName,
  });
  return `https://img.vietqr.io/image/${encodeURIComponent(bankBin)}-${encodeURIComponent(accountNo)}-${template}.png?${query.toString()}`;
}
