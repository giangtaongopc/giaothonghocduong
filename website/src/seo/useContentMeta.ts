import { useEffect } from "react";
import { setDocumentMeta, type PageMeta } from "./meta";

export function useContentMeta(meta?: PageMeta) {
  const { title, description } = meta ?? {};
  useEffect(() => {
    if (title !== undefined && description !== undefined) setDocumentMeta({ title, description });
  }, [title, description]);
}
