// Kiểu cho thư viện earcut 3 (tam giác hoá đa giác có lỗ) – gói không kèm tệp kiểu.
declare module "earcut" {
  export default function earcut(data: ArrayLike<number>, holeIndices?: ArrayLike<number> | null, dim?: number): number[];
}
