import { useEffect } from "react";
import { useTx, type Tx } from "@/i18n/tx";
import { setDocumentMeta, type PageMeta } from "./meta";

export function useContentMeta(resolve: (tx: Tx) => PageMeta | undefined) {
  const tx = useTx("seo");
  const { title, description } = resolve(tx) ?? {};
  useEffect(() => {
    if (title !== undefined && description !== undefined) setDocumentMeta({ title, description });
  }, [title, description]);
}
