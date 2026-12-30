// Kiểu dữ liệu mô phỏng một tình huống Thoát Điểm Mù (tệp scenes.json do chủ dự án sinh, đúng README "Sinh Tinh Huong Auto").
// Hệ toạ độ: mét, giây, radian; x hướng đông, y hướng bắc (nhìn từ trên xuống); h tính từ trục +x ngược chiều kim đồng hồ.
// Trong three.js: position = (x, độ cao, −y), rotation.y = h.

export type Pt = [number, number];
/** [t, x, y, h, v] – bước 0,25 s, nội suy tuyến tính; xe có rơ-moóc thêm phần tử thứ 6 = hướng rơ-moóc */
export type TrackPt = [number, number, number, number, number] | [number, number, number, number, number, number];

export interface Zone {
  name: string;
  label: string;
  /** toạ độ theo thân xe: x tiến về trước, y sang trái */
  poly: Pt[];
  /** chỉ che được vật cao tối đa bằng ngần này (m) */
  hmax: number;
  /** (bản vá web) vùng chỉ còn tới lúc này (giây) ở phương án có ghi – vd. hành lý đã xếp gọn, gương đã chỉnh đúng (nhóm 10). */
  den?: Partial<Record<VariantId, number>>;
  /** (bản vá web) vùng chỉ có từ lúc này (giây) – vd. vùng khuất sau cột A dịch chỗ khi người lái nghiêng người (BM046). */
  tu?: Partial<Record<VariantId, number>>;
}

/** Trang bị của xe làm hạn chế tầm nhìn (nhóm 10): vẽ đồ vật tương ứng; `xong` = lúc đã khắc phục (xếp gọn, chỉnh đúng) theo phương án. */
export interface TrangBi {
  loai: "cot_a" | "hanh_ly" | "guong_lech" | "hang_cong_kenh";
  xong?: Partial<Record<VariantId, number>>;
}

/**
 * Rơ-moóc (xe container): khung toạ độ gốc tại chốt kéo, đặt cách tâm đầu kéo `hitch` m theo hướng đầu kéo (âm = phía
 * sau), x tiến về trước, thân rơ-moóc từ x = 0 lùi về x = −L; `axle` = cụm trục sau tính từ tâm rơ-moóc.
 */
export interface TrailerDef {
  L: number;
  W: number;
  H: number;
  hitch: number;
  axle: number;
  color: string;
  zones: Zone[];
}

export interface VehicleDef {
  name: string;
  L: number;
  W: number;
  H: number;
  eye: number;
  color: string;
  zones: Zone[];
  trailer: TrailerDef | null;
  kind: string;
  speed: number;
}
export interface ObjectDef {
  name: string;
  color: string;
  h: number;
}
export interface Vocab {
  version: string;
  vehicles: Record<string, VehicleDef>;
  objects: Record<string, ObjectDef>;
  ground: Record<string, string>;
}

export interface GroundPoly {
  kind: string;
  z: number;
  poly: Pt[];
  /** Mặt nền theo cao độ dốc (`Scene.terrain`) – đa giác phải là hình chữ nhật thẳng trục (bản vá web). */
  doc?: boolean;
}
export interface Marking {
  style: string;
  color: string;
  w: number;
  pts: Pt[];
}
export interface SceneObject {
  kind: string;
  shape: "box" | "poly" | "cyl";
  x: number;
  y: number;
  l: number;
  w: number;
  h: number;
  rot: number;
  poly?: Pt[];
  label?: string;
  /** Cao độ chân vật (m) – vd. lan can trên cầu, mặt cầu vượt (bản vá web). */
  z0?: number;
  /** Góc dốc dọc theo hướng `rot` (rad) – lan can theo dốc cầu (bản vá web). */
  doc?: number;
  /** Cầu nông thôn (BM063): "cau_son" = lan can gờ đỏ trắng, trụ trắng đầu đỏ, hai thanh ngang; "mo_cau" = bệ gắn bảng tên cuối lan can; "bui_ram" = bụi cây rậm sát đất. "pha" = thân phà sông: mạn, lối hành khách có mái, buồng lái (sàn phà là nền deck). "sut_lun" = mép đường sụt xuống sông (đa giác `poly`, nền đường phải khoét sẵn). "da_roi" = tảng đá rơi, "dong_dat" = đống đất sạt (viền `poly`, đỉnh ở x, y) – Sim/SatLo.tsx. "rao_day" = cọc tiêu ở từng đỉnh `poly` (đường hở) + dây rào đỏ trắng căng giữa các cọc. Đường đèo (Sim/NuiDeo.tsx): "vach_nui" = hình vách đá liền khối, "khoi_che" = khối che tầm nhìn của vách đó (không vẽ), "ta_luy" = sườn dốc xuống vực (nửa đầu `poly` mép trên, nửa sau chân dốc), "nui_xa" = núi nền phía xa. Nhà (building): "xuong" = nhà xưởng / kho khu công nghiệp (vách tôn, cửa cuốn lớn), "nha_hang" = nhà hàng một tầng có bảng tên (`label`), thay cho nhà phố mặc định. Trụ (pole): "cong" = cổng chào, xà + bảng tên bắc sang trụ đối xứng qua y = 0, "cong_truong" = cổng trường. "truong" = dãy phòng học. Sạp (stall): "xe_day" = xe đẩy hàng. Hàng xe đỗ
   * (moto_row): "xe_dap" = hàng xe đạp thay cho xe máy. */
  kieu?:
    | "ham"
    | "vach_tang_ham"
    | "tran_tang_ham"
    | "khoi_dat"
    | "guong_cau"
    | "cot_ham"
    | "cau_bo"
    | "kien_hang"
    | "cong_nha_may"
    | "pha"
    | "sut_lun"
    | "dong_rom"
    | "hang_cay"
    | "duong_ray"
    | "den_ngang"
    | "can_chan"
    | "choi_gac"
    | "bien_cheo"
    | "rao_day"
    | "da_roi"
    | "dong_dat"
    | "vach_nui"
    | "khoi_che"
    | "ta_luy"
    | "nui_xa"
    | "cau_son"
    | "mo_cau"
    | "bui_ram"
    | "xuong"
    | "nha_hang"
    | "cong"
    | "cong_truong"
    | "truong"
    | "xe_day"
    | "xe_dap";
  /** Cổng trường ("cong_truong"): bề rộng lối đi giữa hai trụ (m), xà + bảng tên bắc về phía +x. */
  rong?: number;
  /** Đường ngang (Sim/DuongSat.tsx): đèn báo ("den_ngang") đỏ nháy, cần chắn ("can_chan") đóng cho tới giây này rồi mở; không ghi = đóng suốt cảnh.
   * "duong_ray": `rong` = bề rộng đường bộ cắt qua. */
  mo?: Partial<Record<VariantId, number>>;
  /** Đường ngang lúc đầu mở: [giây đèn bắt đầu nháy, giây cần bắt đầu hạ] (BM096). */
  dong?: Partial<Record<VariantId, [number, number]>>;
  /** Rào dây bị xe tông: ở cách làm `cach`, từ giây `t` cọc thứ `coc` ngã và hai đoạn dây buộc vào nó đứt (BM074). */
  nga?: { cach: VariantId; t: number; coc: number };
  /** Vật được đặt xuống giữa cảnh: chỉ hiện trong khoảng [t0, t1] ở cách làm có ghi (BM103 – cọc + dây rào, biển tam giác). Chỉ dùng cho "rao_day" và "triangle". */
  hien?: Partial<Record<VariantId, [number, number]>>;
  /** Ống hầm ("ham"): `poly` = tim ống, `w` = bề rộng lòng hầm, `h` = chiều cao đỉnh vòm; đầu nào có cửa hầm (Sim/Ham.tsx). */
  cua?: ("dau" | "cuoi")[];
  /** Tầng hầm (nhóm 24, Sim/TangHam.tsx): "vach_tang_ham" = vách, `poly` là đường gấp khúc hở có lòng hầm bên trái, `h` cao độ đỉnh; "tran_tang_ham" = trần ở
   * `z0`, `den` = các đường treo đèn tuýp; "khoi_dat" = đất và sân hai bên dốc; "guong_cau" = gương cầu lồi, `rot` hướng mặt gương; "cot_ham" = cột sơn vàng đen. */
  den?: Pt[][];
  /** "cau_bo" = cẩu bờ xếp dỡ container ở mép cầu cảng (Sim/CangBien.tsx), không tính là vật che. Nhà máy (Sim/NhaMay.tsx): "kien_hang" = chồng kiện hàng trên pa-lét, "cong_nha_may" = trụ cổng + thanh chắn đang mở. */
  /** Vách phía máy quay: viền vách vẽ sát chân (không vắt ngang trước xe ở góc Toàn cảnh). */
  matCat?: boolean;
  /** Gương cầu: hướng ảnh hiện giữa gương (rad) = tia phản xạ của người lái đang tới gần. */
  soi?: number;
  /** Màu riêng của sạp / xe đẩy (mái che), vách hầm, mặt khối đất. */
  mau?: string;
}
export interface SceneActor {
  id: string;
  type: string;
  role: "player" | "hazard" | "traffic" | "obstacle";
  label: string;
  color?: string;
  static?: [number, number, number];
  extraZones?: Zone[];
  /** (bản vá web) chỉ hiện trong khoảng [t0, t1] (giây) ở phương án có ghi; phương án không ghi → không hiện. Không có → luôn hiện. */
  hien?: Partial<Record<VariantId, [number, number]>>;
  /** (bản vá web) người này là tài xế của xe có id này, đang xuống xe đi bộ kiểm tra quanh xe. */
  taiXeCua?: string;
  /** (bản vá web) xe hai bánh dựng chân chống, không có người ngồi (xe hỏng – BM065). */
  khongNguoi?: boolean;
  /** (bản vá web) người lớn mặc áo đúng màu `color` (nhân viên bến phà mặc áo cam). */
  mauAo?: boolean;
  /** (bản vá web) công nhân cầm cờ gác đường: dang hai tay bắt dừng tới giây này rồi vẫy cho đi (BM085). */
  raHieu?: Partial<Record<VariantId, number>>;
  /** (bản vá web) xe gặp sự cố đứng trên đường: nháy đèn khẩn cấp (cả hai bên) suốt cảnh, mở nắp ca-pô – Luật 36 Điều 18 khoản 7. */
  suCo?: boolean;
  /** (bản vá web) "cong_nhan" vẽ thành người gác chắn đường sắt: áo xanh, đai phản quang, mũ kê-pi, cầm cờ đỏ (BM096). */
  gacChan?: boolean;
  /** (bản vá web) xe con gặp sự cố mà không mở nắp ca-pô (nổ lốp – BM088). */
  dongCapo?: boolean;
  /** không ghi nhãn chữ (nhãn của người đứng cạnh đã nói rõ – BM103 "Bạn (tài xế xe hỏng)" đứng sát xe của mình) */
  khongNhan?: boolean;
  /** (bản vá web) "cong_nhan" ôm một chiếc lốp trước ngực (người thay lốp – BM088). */
  omLop?: boolean;
  /** (bản vá web) "cong_nhan" vẽ thành cảnh sát giao thông: quân phục vàng, mũ trắng, cầm gậy chỉ huy (BM090). */
  csgt?: boolean;
  /** (bản vá web) người chăn bò: đội nón lá, cầm roi (BM093). */
  chanBo?: boolean;
  /** (bản vá web) người lớn giơ tay báo hiệu khi qua đường trong khoảng [t0, t1] (BM095). */
  gioTay?: Partial<Record<VariantId, [number, number]>>;
  /** (bản vá web) xe dài đi ngang ra từ sau vật che: tính khuất theo mũi xe, không theo tâm xe (BM091). */
  khuatMui?: boolean;
  /** (bản vá web) trang bị làm hạn chế tầm nhìn: cột A, hành lý che kính sau, gương lệch, hàng cồng kềnh (nhóm 10). */
  trangBi?: TrangBi;
}
export type EventType =
  | "seen"
  | "detect"
  | "brake"
  | "wait"
  | "go"
  | "collision"
  | "den_xanh"
  | "den_vang"
  | "den_do"
  | "xi_nhan"
  | "coi"
  | "nhin"
  | "xep_hang"
  | "chinh_guong"
  | "khuat_cot"
  | "khuat_vali"
  | "nhin_lui"
  | "nhich"
  | "nhin_hai_ben"
  | "bat_den"
  | "den_xa"
  | "den_gan"
  | "loa"
  | "che_nang"
  | "giam_toc"
  | "giu_khoang_cach"
  | "nhin_den"
  | "tau_qua"
  | "mo_chan"
  | "bao_tau"
  | "ha_chan"
  | "lach_chan"
  | "gac_chan"
  | "nhap_lan"
  | "cat_lan"
  | "chuyen_lan"
  | "vao_giam_toc"
  | "ra_cao_toc"
  | "den_khan_cap"
  | "dat_rao"
  | "dat_canh_bao"
  | "roi_xa"
  | "goi_bao"
  | "tuong_trong"
  | "vao_vong"
  | "cat_ra"
  | "ra_vong"
  | "tang_toc"
  | "lan_tim"
  | "thay_guong"
  | "lao_ra"
  | "di_tat"
  | "len_khe"
  | "bao_nguoi_lai"
  | "nghe_canh_gioi"
  | "xe_vao_cho"
  | "ra_cong"
  | "chay_tien_khuat"
  | "vao_loi"
  | "chay_lui"
  | "dung_xa"
  | "bam_theo"
  | "theo_bao_ve"
  | "suyt"
  | "vao_ham"
  | "choi_cua_ham";

/**
 * Điều kiện môi trường làm ngắn tầm nhìn của Bạn (bản vá web, nhóm 12) – tính ở scene/moiTruong.ts.
 * `nhin`: quãng nhìn (m) theo mốc [giây, mét], nội suy. `non`: đường tối, chỉ thấy trong nón đèn phía trước (nửa góc `nua`), quanh xe chỉ
 * thấy `gan` m. `choi`: chỉ mất tầm nhìn trong quạt chói quanh hướng mặt trời. `loa`: mức lóa 0..1 theo mốc (màn trắng ở góc Mắt bạn).
 * `den`: đèn chiếu sáng của từng xe [từ giây, chế độ]; không ghi = chiếu gần. `buiNuoc`: xe làm bắn bụi nước phía sau.
 */
export interface MoiTruong {
  loai: "mua" | "nang" | "loa" | "suong" | "toi" | "ham";
  /** Hầm đường bộ (nhóm 22): cửa hầm ở `x`; "vao" = ngoài nắng nhìn vào tối, "ra" = trong tối nhìn ra chói. Không ghi = cả cảnh ở trong hầm, chỉ có đèn hầm. */
  cua?: { x: number; kieu: "vao" | "ra" };
  nhin: Record<VariantId, [number, number][]>;
  non?: { nua: number; gan: number };
  choi?: { huong: number; nua: number };
  loa?: Partial<Record<VariantId, [number, number][]>>;
  den?: Partial<Record<VariantId, Record<string, [number, "tat" | "gan" | "xa"][]>>>;
  buiNuoc?: string;
}

/**
 * Đèn tín hiệu giao thông (bản vá web): đỏ cho tới lúc `xanh` của từng phương án, rồi xanh. `huong`: hướng mặt đèn nhìn
 * về phía dòng xe nó điều khiển (rad, như hướng xe). Phương án không ghi `xanh` → đỏ suốt.
 */
export interface DenTinHieu {
  x: number;
  y: number;
  huong: number;
  xanh: Partial<Record<VariantId, number>>;
  /** Số giây đèn xanh (mặc định 20), sau đó vàng 3 s rồi đỏ – bảng đếm giây cạnh đèn đếm ngược pha đang sáng */
  giayXanh?: number;
  /**
   * Đèn NGƯỢC PHA (hướng cắt ngang): đang xanh, vàng 3 s trước mốc này, từ mốc này đỏ (đếm lùi `giayDo` s, mặc định
   * 23 = xanh 20 + vàng 3 của hướng kia). Có trường này thì bỏ qua `xanh`.
   */
  doLuc?: Partial<Record<VariantId, number>>;
  giayDo?: number;
  /** Dùng với `doLuc`: hết `giayDo` s đỏ thì XANH LẠI `giayXanh` s (mặc định 20), vàng 3 s, rồi đỏ (một chu kỳ đủ). */
  xanhLai?: boolean;
  /** Hạ hộp đèn thấp hơn mặc định (m) – BM044: đèn cột thấp ven phố, thân xe buýt che kín từ tầm mắt người lái */
  ha?: number;
}
export interface SceneEvent {
  t: number;
  type: EventType;
  by?: string;
  target?: string;
  a?: string;
  b?: string;
  x?: number;
  y?: number;
  kmh?: number;
  /** sự kiện xi_nhan / nhin: 1 = trái, −1 = phải */
  huong?: 1 | -1;
  /** sự kiện nhin (người đi xe hai bánh quay đầu quan sát): hết lúc này thì quay đầu về phía trước */
  den?: number;
}
export interface Variant {
  label: string;
  text: string;
  story: string;
  duration: number;
  tracks: Record<string, TrackPt[]>;
  events: SceneEvent[];
  /**
   * Xi nhan GHI SẴN (bản vá web) theo xe: các khoảng [từ, đến, hướng] (1 = trái, −1 = phải). Xe có ghi thì chỉ theo đây
   * (bật cả lúc đứng chờ rẽ), xe không ghi thì đoán theo hướng đánh lái.
   */
  xiNhan?: Record<string, [number, number, 1 | -1][]>;
  /** `suyt`: không va chạm nhưng suýt xảy ra – câu báo kết quả thay cho "An toàn – không va chạm". */
  outcome: { collision: boolean; impactKmh: number; with_: string | null; suyt?: string };
}
export type VariantId = "wrong" | "right";

export interface Scene {
  id: string;
  group: { no: number; name: string };
  title: string;
  description: string;
  mechanism: string;
  playerRole: string;
  bounds: [number, number, number, number];
  env: { time: "day" | "dusk" | "night"; weather: "clear" | "rain" | "fog"; range?: number };
  /** (bản vá web) thời tiết / ánh sáng làm ngắn tầm nhìn của Bạn */
  moiTruong?: MoiTruong;
  ground: GroundPoly[];
  markings: Marking[];
  objects: SceneObject[];
  signs: { code: string; x: number; y: number; facing?: number; h?: number; label: string }[];
  labels: { x: number; y: number; text: string }[];
  /** Đèn tín hiệu đổi màu theo thời gian (bản vá web) */
  den?: DenTinHieu[];
  /**
   * Gợi ý máy quay (bản vá web). `toanCanhDoc`: góc Toàn cảnh nhìn dốc gần thẳng đứng – cảnh hẻm hẹp kẹp giữa dãy nhà
   * (nhìn xiên thì mái nhà che kín lòng hẻm, không thấy xe). `diem`: điểm luôn đưa vào khung Toàn cảnh / Trên cao (nơi lời kể
   * nhắc tới mà không phải xe, vd. cổng trường người chơi muốn sang – BM027).
   * `theo`: mở đầu cảnh khung Toàn cảnh / Trên cao bám theo xe `id` (vd. xe buýt chạy tới trạm) tới giây `den`, sau đó mới về bạn.
   * `canCanh`: tới giây này khung 3D chỉ ôm xe bạn (việc làm ngay tại xe: xếp hành lý, chỉnh gương), chưa kéo rộng theo xe ở xa.
   * `huong`: hướng nhìn Toàn cảnh cố định (rad, 0 = nhìn về đông), không tự chọn (BM044: nhìn từ sau lưng để thấy mặt đèn).
   */
  /**
   * Dốc cầu (bản vá web): dải y0 ≤ y ≤ y1 có cao độ theo x (nội suy tuyến tính `profile` [x, z]); ngoài dải cao độ 0.
   * `gam`: khoảng x mặt cầu nằm trên khoảng trống (sông) – vẽ dầm mỏng thay vì taluy đắp kín.
   */
  terrain?: { y0: number; y1: number; profile: [number, number][]; gam?: [number, number]; nuoc?: number } | null;
  camera?: {
    toanCanhDoc?: boolean;
    huong?: number;
    diem?: [number, number][];
    theo?: { id: string; den: number };
    canCanh?: Partial<Record<VariantId, number>>;
    /** khung không ôm các xe đang đỗ (bãi đỗ xe dài – ôm hết thì xe bạn và người nhỏ tí, BM048) */
    boXeDo?: boolean;
    /** xe che (vai "traffic") phải vào khung Toàn cảnh cùng Bạn; có trường này thì khung ôm rộng tới 52 m (cao tốc, xe cách nhau xa) */
    om?: string[];
  } | null;
  actors: SceneActor[];
  /** them (bản vá web): các xe khác cũng vẽ vùng khuất (vd. BM037 xe tải + ô tô). */
  /** (bản vá web) đường cao tốc – không nhắc "chưa có vạch cho người đi bộ" (Điều 25 khoản 3: người đi bộ không được đi trên cao tốc). */
  caoToc?: boolean;
  observer: { actor: string; targetH: number; them?: string[] };
  zonesOff: Record<VariantId, string[]>;
  /** (bản vá web) không tô tím "chỗ Bạn không thấy" do vật / xe khác che – cảnh chỉ nói về một thứ che ngay trên xe Bạn (BM048). */
  khongTim?: boolean;
  conflict: { x: number; y: number; note: string } | null;
  variants: Record<VariantId, Variant>;
  status: string;
}
