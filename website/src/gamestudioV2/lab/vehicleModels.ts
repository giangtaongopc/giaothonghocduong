/**
 * Sổ mô hình xe / vật thể đường phố tải từ Sketchfab (chủ dự án tải ngày 05/12/2026 về D:\giaothonghocduong\model-vihicle – thư mục
 * gốc KHÔNG đưa vào git). Mỗi mô hình có 2 bản do Sketchfab chuyển: texture 4K (máy mạnh) và texture 1K (máy yếu, tên có "(1)").
 * Bản đưa lên web do scripts/gs2/optimize-vehicle.mjs tạo: <id>-low.glb (1K, WebP ≤ 1024) và <id>-high.glb (4K → WebP ≤ 2048),
 * giảm lưới theo ngân sách, nén meshopt.
 *
 * Giấy phép đọc từ chính tệp GLB (asset.extras do Sketchfab ghi). CC-BY 4.0: được dùng kể cả thương mại, được sửa, NHƯNG phải ghi
 * tác giả + giấy phép + nguồn ở nơi hiển thị (tab này) và trang nguồn. Tên hãng (Honda, Isuzu, Mercedes-Benz, Toyota) là nhãn hiệu
 * của hãng – giấy phép CC chỉ áp cho mô hình 3D; trên giao diện học sinh gọi theo loại xe, không quảng bá hãng.
 */
export type VehicleModelStatus = "len-web" | "codex-lam" | "khong-dung";

export interface VehicleModel {
  id: string;
  label: string;
  /** Tên trên Sketchfab. */
  title: string;
  author: string;
  authorUrl: string;
  license: "CC-BY-4.0" | "CC-BY-NC-SA-4.0";
  sourceUrl: string;
  /** Thư mục + tệp gốc trong model-vihicle/ (4K, 1K). */
  raw: { dir: string; high: string; low: string };
  trisOriginal: number;
  /** Ngân sách tam giác khi tối ưu (máy yếu + máy mạnh). */
  trisBudget: number;
  status: VehicleModelStatus;
  note: string;
}

export const LICENSE_URL = {
  "CC-BY-4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC-BY-NC-SA-4.0": "https://creativecommons.org/licenses/by-nc-sa/4.0/",
} as const;

export const VEHICLE_MODELS: readonly VehicleModel[] = [
  {
    id: "xe-dap-co-dien",
    label: "Xe đạp cổ điển",
    title: "Classic Bicycle (Lowpoly / Game ready)",
    author: "by__Rx",
    authorUrl: "https://sketchfab.com/by__Rx",
    license: "CC-BY-4.0",
    sourceUrl: "https://sketchfab.com/3d-models/classic-bicycle-lowpoly-game-ready-da6507928c0c4a5c8776008cdb9f747e",
    raw: { dir: "Classic Bicycle", high: "classic_bicycle__lowpoly__game_ready.glb", low: "classic_bicycle__lowpoly__game_ready (1).glb" },
    trisOriginal: 19822,
    trisBudget: 30000,
    status: "len-web",
    note: "Mẫu đầu tiên – Claude làm: 0,58 MB (máy yếu) / 1,76 MB (máy mạnh), lưới đã gộp còn vài draw call.",
  },
  {
    id: "nha-cho-xe-buyt",
    label: "Nhà chờ xe buýt",
    title: "Standard Bus Stop",
    author: "Pukka Films",
    authorUrl: "https://sketchfab.com/pukkafilms",
    license: "CC-BY-4.0",
    sourceUrl: "https://sketchfab.com/3d-models/standard-bus-stop-32cc4c5f6aa147acabdb173e2d2373fa",
    raw: { dir: "Standard Bus Stop", high: "standard_bus_stop.glb", low: "standard_bus_stop (1).glb" },
    trisOriginal: 11616,
    trisBudget: 20000,
    status: "len-web",
    note: "0,60 MB (máy yếu) / 2,35 MB (máy mạnh). Giữ đủ 11.616 tam giác ở cả hai bậc.",
  },
  {
    id: "xe-so-dream",
    label: "Xe số (mẫu Honda Dream)",
    title: "Honda Dream",
    author: "tientientien",
    authorUrl: "https://sketchfab.com/tientientien",
    license: "CC-BY-4.0",
    sourceUrl: "https://sketchfab.com/3d-models/honda-dream-a84da1b6083e4f38a3f9260fdb1d1edf",
    raw: { dir: "Honda Dream", high: "honda_dream.glb", low: "honda_dream.glb" },
    trisOriginal: 69837,
    trisBudget: 45000,
    status: "len-web",
    note: "0,32 MB (máy yếu) / 0,38 MB (máy mạnh). Dùng màu vật liệu, giảm lưới thêm cho máy yếu.",
  },
  {
    id: "xe-tay-ga",
    label: "Xe tay ga",
    title: "Generic Scooter",
    author: "tonielpro520",
    authorUrl: "https://sketchfab.com/tonielpro520",
    license: "CC-BY-4.0",
    sourceUrl: "https://sketchfab.com/3d-models/generic-scooter-057405f6dd1247ab88dc8e26ee9da462",
    raw: { dir: "Generic Scooter", high: "generic_scooter.glb", low: "generic_scooter.glb" },
    trisOriginal: 125756,
    trisBudget: 50000,
    status: "len-web",
    note: "1,16 MB (máy yếu) / 1,25 MB (máy mạnh). Hai bậc dùng chung nguồn, khác độ phân giải texture.",
  },
  {
    id: "xe-tai-nho-elf",
    label: "Xe tải nhỏ (mẫu Isuzu Elf)",
    title: "Isuzu Elf series",
    author: "Romanov_13",
    authorUrl: "https://sketchfab.com/Romanov13",
    license: "CC-BY-4.0",
    sourceUrl: "https://sketchfab.com/3d-models/isuzu-elf-series-070bc8b65a224ca89a03bb6d67e22edc",
    raw: { dir: "Isuzu Elf series", high: "isuzu_elf_series.glb", low: "isuzu_elf_series.glb" },
    trisOriginal: 191336,
    trisBudget: 60000,
    status: "len-web",
    note: "2,64 MB (máy yếu) / 3,03 MB (máy mạnh). Giảm từ 191.336 còn 109.785 tam giác ở cả hai bậc.",
  },
  {
    id: "xe-cub",
    label: "Xe số cổ (mẫu Honda Super Cub)",
    title: "Honda Super Cub",
    author: "Aleksandr Sagidullin",
    authorUrl: "https://sketchfab.com/jintrim3",
    license: "CC-BY-4.0",
    sourceUrl: "https://sketchfab.com/3d-models/honda-super-cub-9ce554228fc746c89f6d02b995f43c41",
    raw: { dir: "Honda Super cub", high: "honda_super_cub.glb", low: "honda_super_cub (1).glb" },
    trisOriginal: 333676,
    trisBudget: 50000,
    status: "len-web",
    note: "1,02 MB (máy yếu) / 1,38 MB (máy mạnh). Giảm còn 51.337 tam giác, giữ riêng các cụm lưới để hiển thị đúng đèn pha và yếm.",
  },
  {
    id: "xe-buyt",
    label: "Xe buýt (mẫu Mercedes-Benz O-500RS)",
    title: "Cee NewOne 1200 Mercedes-Benz O-500RS BlueTec 5",
    author: "CR3D Modelagens",
    authorUrl: "https://sketchfab.com/cr3dmods",
    license: "CC-BY-4.0",
    sourceUrl: "https://sketchfab.com/3d-models/cee-newone-1200-mercedes-benz-o-500rs-bluetec-5-35d2d9c202674cac883464629082fdb3",
    raw: {
      dir: "Cee NewOne 1200 Mercedes-Benz O-500RS BlueTec 5",
      high: "cee_newone_1200_mercedes-benz_o-500rs_bluetec_5.glb",
      low: "cee_newone_1200_mercedes-benz_o-500rs_bluetec_5 (1).glb",
    },
    trisOriginal: 364954,
    trisBudget: 70000,
    status: "len-web",
    note: "2,83 MB (máy yếu) / 4,06 MB (máy mạnh). Vật liệu đã chuyển sang định dạng tương thích với trình xem, giữ màu sơn gốc.",
  },
  {
    id: "camry",
    label: "Ô tô con (mẫu Toyota Camry)",
    title: "2022 Toyota Camry (XV70) Hybrid",
    author: "Ddiaz Design",
    authorUrl: "https://sketchfab.com/ddiaz-design",
    license: "CC-BY-NC-SA-4.0",
    sourceUrl: "https://sketchfab.com/3d-models/2022-toyota-camry-xv70-hybrid-032e14c718cb4e7e8fbd5b968cb79d04",
    raw: { dir: "2022 Toyota Camry (XV70) Hybrid", high: "2022_toyota_camry_xv70_hybrid.glb", low: "2022_toyota_camry_xv70_hybrid (1).glb" },
    trisOriginal: 1203584,
    trisBudget: 0,
    status: "khong-dung",
    note: "KHÔNG DÙNG: giấy phép NC-SA (cấm thương mại, bản sửa phải cùng giấy phép – dự án dự thi / có thể có tài trợ) + 1,2 triệu tam giác. Cần chủ dự án quyết; nên tìm ô tô CC-BY / CC0 khác.",
  },
];

export function modelFiles(id: string) {
  return { low: `/gs2/vehicles/${id}/${id}-low.glb`, high: `/gs2/vehicles/${id}/${id}-high.glb` };
}

export const STATUS_LABEL: Readonly<Record<VehicleModelStatus, string>> = {
  "len-web": "Đã lên web",
  "codex-lam": "Giao Codex",
  "khong-dung": "Không dùng",
};
