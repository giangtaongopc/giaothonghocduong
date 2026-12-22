import { Fragment } from "react";
import { Link } from "react-router";
import { goc, tachTenLuat } from "@/vanBanLuat/neo";

/** Câu chữ có nhắc tên văn bản luật ("Luật 36/2024", "QCVN 41:2024"…): tên văn bản bấm được, mở trang đọc văn bản đó. */
export function ChuCoLuat({ text }: { text: string }) {
  return tachTenLuat(text).map((m, i) =>
    typeof m === "string" ? (
      <Fragment key={i}>{m}</Fragment>
    ) : (
      <Link key={i} to={`${goc}/${m.slug}`} className="font-bold text-info underline underline-offset-4">
        {m.chu}
      </Link>
    ),
  );
}
