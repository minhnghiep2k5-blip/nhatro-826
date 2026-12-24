import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  Search,
  MapPin,
  MessageCircle,
  FileText,
  Receipt,
  KeyRound,
} from "lucide-react";
import { useChatStore } from "@/features/chatbot";
import { useHouseInfo } from "@/features/setting";
import { ROUTES } from "@/routes/routes";
import { EmptyState, Spinner } from "@/shared/components/ui";
import { formatVnd, resolveUploadUrl } from "@/shared/utils";
import { RoomCard } from "../components/RoomCard";
import { RoomLoadError } from "../components/RoomLoadError";
import { useRooms } from "../hooks/useRooms";

export const HomePage = () => {
  const rooms = useRooms({ status: "available", page: 1, limit: 6 });
  const { data: house } = useHouseInfo();
  const openChat = useChatStore((s) => s.openWithPrompt);
  const navigate = useNavigate();
  const [budget, setBudget] = useState("");
  const [people, setPeople] = useState("1");
  const featured = rooms.data?.data.find((room) => room.thumbnailUrl);

  return (
    <div>
      <section className="bg-[#f4f3ed]">
        <div className="site-shell grid items-center gap-10 py-10 lg:grid-cols-2 lg:gap-16 lg:py-16">
          <div className="space-y-6">
            <p className="section-label flex items-center gap-2">
              <MapPin size={15} /> Phan Đình Phùng · Thái Nguyên
            </p>
            <h1 className="max-w-xl text-4xl leading-tight font-semibold tracking-tight text-slate-900 sm:text-5xl xl:text-6xl">
              Phòng cho thuê
              <br />
              <span className="text-blue-700">tại Nhà trọ 826</span>
            </h1>
            <p className="max-w-lg text-base leading-7 text-slate-600">
              Chọn số người ở và ngân sách để xem phòng trống, giá thuê và chi phí
              sinh hoạt. Gửi yêu cầu để chủ trọ tư vấn và hẹn xem phòng.
            </p>
            <form
              className="surface grid gap-3 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
              onSubmit={(event) => {
                event.preventDefault();
                const params = new URLSearchParams({ occupants: people });
                if (budget) params.set("max_price", budget);
                navigate(ROUTES.ROOMS + "?" + params.toString());
              }}
            >
              <label className="space-y-2 text-xs font-medium text-slate-600">
                <span>Ngân sách thuê / tháng</span>
                <select
                  aria-label="Ngân sách thuê mỗi tháng"
                  className="w-full rounded-lg bg-slate-50 px-3 py-3 text-sm text-slate-900"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                >
                  <option value="">Tất cả mức giá</option>
                  <option value="1500000">Đến 1,5 triệu</option>
                  <option value="2000000">Đến 2 triệu</option>
                  <option value="3000000">Đến 3 triệu</option>
                </select>
              </label>
              <label className="space-y-2 text-xs font-medium text-slate-600">
                <span>Số người ở</span>
                <select
                  aria-label="Số người ở"
                  className="w-full rounded-lg bg-slate-50 px-3 py-3 text-sm text-slate-900"
                  value={people}
                  onChange={(e) => setPeople(e.target.value)}
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} người
                    </option>
                  ))}
                </select>
              </label>
              <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800">
                <Search size={17} />
                Tìm phòng
              </button>
            </form>
            <button
              className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:underline"
              onClick={() =>
                openChat(
                  "Mình cần tìm phòng, bạn có thể tư vấn theo ngân sách và số người ở không?",
                )
              }
            >
              <MessageCircle size={18} /> Cần gợi ý? Hỏi trợ lý AI 826{" "}
              <ArrowRight size={16} />
            </button>
          </div>
          {rooms.isLoading ? <div role="status" aria-label="Đang tải ảnh phòng" className="aspect-[5/4] rounded-[2rem] bg-emerald-900/10 motion-safe:animate-pulse" /> : featured ? (
            <Link
              to={ROUTES.ROOM_DETAIL.replace(":slug", featured.slug)}
              className="group relative block overflow-hidden rounded-[2rem] bg-slate-200"
            >
              <img
                src={resolveUploadUrl(featured.thumbnailUrl)}
                alt={featured.name}
                className="aspect-[5/4] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                fetchPriority="high"
              />
              <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-3 rounded-2xl bg-white/95 p-5 backdrop-blur">
                <div>
                  <p className="mb-1 text-xs text-slate-500">
                    Phòng đang trống · {featured.area} m²
                  </p>
                  <p className="font-semibold">{featured.name}</p>
                  <p className="mt-1 text-sm text-blue-700">
                    {formatVnd(featured.price)} / tháng
                  </p>
                </div>
                <ArrowRight className="shrink-0" size={22} />
              </div>
            </Link>
          ) : (
            <div className="rounded-[2rem] bg-blue-900 p-10 text-white">
              <KeyRound className="mb-8 h-12 w-12" />
              <h2 className="text-3xl font-semibold">Nhà trọ 826</h2>
              <p className="mt-4 leading-7 text-blue-100">
                {house?.houseAddress || "Phường Phan Đình Phùng, Thái Nguyên"}
              </p>
              <Link
                to={ROUTES.ROOMS}
                className="mt-8 inline-flex items-center gap-2 font-medium"
              >
                Xem danh sách phòng <ArrowRight size={18} />
              </Link>
            </div>
          )}
        </div>
      </section>
      <section className="site-shell py-12 sm:py-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            
            <h2 className="text-3xl font-semibold tracking-tight">
              Phòng đang trống
            </h2>
          </div>
          <Link
            to={ROUTES.ROOMS}
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"
          >
            Xem tất cả <ArrowRight size={16} />
          </Link>
        </div>
        {rooms.isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : rooms.isError ? (
          <RoomLoadError onRetry={() => void rooms.refetch()} />
        ) : rooms.data?.data.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.data.data.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Hiện chưa có phòng trống"
            description="Liên hệ chủ trọ để hỏi lịch phòng dự kiến sẵn sàng."
          />
        )}
      </section>
      <section className="border-y border-slate-200 bg-white">
        <div className="site-shell grid gap-8 py-10 md:grid-cols-3">
          {[
            {
              icon: Search,
              title: "Chọn phòng theo nhu cầu",
              text: "Lọc giá thuê, diện tích, tầng và tiện ích. Xem ảnh và chi phí trước khi đăng ký.",
            },
            {
              icon: FileText,
              title: "Gửi yêu cầu và hẹn xem",
              text: "Chủ trọ tiếp nhận, xác nhận lịch hẹn và hướng dẫn lập hợp đồng.",
            },
            {
              icon: Receipt,
              title: "Theo dõi trong suốt kỳ thuê",
              text: "Tra cứu hợp đồng, từng khoản hóa đơn và số tiền đã thanh toán trong tài khoản.",
            },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-4">
              <Icon size={24} className="mt-1 shrink-0 text-blue-700" />
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
