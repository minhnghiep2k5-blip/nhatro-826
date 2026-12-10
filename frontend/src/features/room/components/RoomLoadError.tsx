import { Button, EmptyState } from '@/shared/components/ui';

export function RoomLoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <EmptyState
      title="Chưa tải được thông tin phòng"
      description="Kiểm tra kết nối rồi thử tải lại."
      action={
        <Button variant="outline" onClick={onRetry}>
          Thử lại
        </Button>
      }
    />
  );
}
