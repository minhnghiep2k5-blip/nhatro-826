import { Star, Trash2, Upload } from 'lucide-react';
import { Button, Modal, Spinner } from '@/shared/components/ui';
import { resolveUploadUrl } from '@/shared/utils';
import { useAdminRoomDetail, useRoomMutations } from '../../hooks/useRooms';

interface RoomImageManagerProps {
  roomId: number | null;
  onClose: () => void;
}

export const RoomImageManager = ({
  roomId,
  onClose,
}: RoomImageManagerProps) => {
  const { data: room, isLoading } = useAdminRoomDetail(roomId);
  const { uploadImages, setThumbnail, deleteImage } = useRoomMutations();

  const handleUpload = (files: FileList | null) => {
    if (!roomId || !files || files.length === 0) return;
    uploadImages.mutate({ id: roomId, files: Array.from(files) });
  };

  return (
    <Modal
      isOpen={Boolean(roomId)}
      onClose={onClose}
      title={room ? `Quản lý ảnh — ${room.code}` : 'Quản lý ảnh phòng'}
      maxWidthClass="max-w-3xl"
    >
      {isLoading || !room ? (
        <div className="flex justify-center py-10">
          <Spinner />
        </div>
      ) : (
        <div className="space-y-4">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-sm font-medium text-slate-600 hover:border-blue-400 hover:text-blue-600">
            <Upload className="h-4 w-4" />
            <span>
              {uploadImages.isPending
                ? 'Đang tải ảnh lên...'
                : 'Chọn một hoặc nhiều ảnh (JPEG, PNG, WebP ≤ 5MB)'}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(e) => handleUpload(e.target.files)}
            />
          </label>

          {room.images.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Phòng này chưa có ảnh nào.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {room.images.map((img) => {
                const isThumb = room.thumbnailUrl === img.imageUrl;
                return (
                  <div
                    key={img.id}
                    className={`overflow-hidden rounded-xl border bg-white ${
                      isThumb ? 'border-blue-500 ring-2 ring-blue-200' : 'border-slate-200'
                    }`}
                  >
                    <img
                      src={resolveUploadUrl(img.imageUrl)}
                      alt="Room"
                      className="h-32 w-full object-cover"
                    />
                    <div className="flex items-center justify-between gap-1 p-2">
                      <Button
                        size="sm"
                        variant={isThumb ? 'primary' : 'outline'}
                        disabled={isThumb || setThumbnail.isPending}
                        onClick={() =>
                          setThumbnail.mutate({
                            roomId: room.id,
                            imageId: img.id,
                          })
                        }
                      >
                        <Star className="h-3.5 w-3.5" />
                        {isThumb ? 'Ảnh bìa' : 'Đặt bìa'}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label="Xóa ảnh"
                        onClick={() => deleteImage.mutate(img.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};
