import { ImageUpload } from '@/shared/components/media/ImageUpload';
import { Star, Trash2 } from 'lucide-react';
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-600">Ảnh rõ nét giúp khách chọn phòng dễ hơn.</p>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{room.images.length} ảnh</span>
          </div>
          <ImageUpload label="Tải ảnh phòng" multiple busy={uploadImages.isPending}
            onSelect={(files) => uploadImages.mutate({ id: room.id, files })} />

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
                      alt={`Ảnh phòng ${room.code}`}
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
