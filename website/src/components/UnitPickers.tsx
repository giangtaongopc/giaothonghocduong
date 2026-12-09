// Ô chọn tỉnh/thành (chia theo 6 vùng) và xã/phường (của tỉnh đã chọn) – dữ liệu từ migration 005.
import { useEffect, useMemo, useState } from "react";
import { Combobox } from "./Combobox";
import { listProvinces, listWards } from "@/lib/api";
import { groupProvinces, type Province, type Ward } from "@/lib/adminUnits";
import { useTx } from "@/i18n/tx";

export function useProvinces() {
  const [provinces, setProvinces] = useState<Province[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    listProvinces()
      .then((p) => alive && setProvinces(p))
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, []);
  return { provinces, error };
}

interface ProvinceProps {
  value: number | null;
  onChange: (id: number | null) => void;
  label?: string;
  placeholder?: string;
  clearable?: boolean;
  hideLabel?: boolean;
}

export function ProvincePicker({ value, onChange, label, placeholder, clearable, hideLabel }: ProvinceProps) {
  const tx = useTx("hoSo");
  const { provinces, error } = useProvinces();
  const groups = useMemo(() => groupProvinces(provinces ?? []), [provinces]);
  return (
    <Combobox
      label={label ?? tx("Tỉnh/thành phố")}
      hideLabel={hideLabel}
      groups={groups}
      value={value}
      onChange={onChange}
      placeholder={error ? tx("Chưa tải được danh sách tỉnh") : (placeholder ?? tx("Gõ tên tỉnh, thành phố…"))}
      loading={!provinces && !error}
      emptyText={error ? tx(error) : tx("Không có tỉnh, thành nào khớp.")}
      clearable={clearable}
      matchGroupTitle
    />
  );
}

interface WardProps {
  provinceId: number | null;
  provinceName: string | null;
  value: number | null;
  onChange: (id: number | null) => void;
}

export function WardPicker({ provinceId, provinceName, value, onChange }: WardProps) {
  const [wards, setWards] = useState<{ provinceId: number; list: Ward[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (provinceId === null) return;
    let alive = true;
    setError(null);
    listWards(provinceId)
      .then((list) => alive && setWards({ provinceId, list }))
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [provinceId]);

  const list = wards && wards.provinceId === provinceId ? wards.list : null;
  const groups = useMemo(
    () => (list && provinceName ? [{ title: `${provinceName} · ${list.length} xã, phường`, options: list.map((w) => ({ id: w.id, label: w.name })) }] : []),
    [list, provinceName],
  );

  return (
    <Combobox
      label="Xã/phường/đặc khu"
      groups={groups}
      value={value}
      onChange={onChange}
      disabled={provinceId === null}
      placeholder={provinceId === null ? "Chọn tỉnh/thành trước" : error ? "Chưa tải được danh sách" : "Gõ tên xã, phường…"}
      loading={provinceId !== null && !list && !error}
      emptyText={error ?? "Không có xã/phường nào khớp."}
    />
  );
}
