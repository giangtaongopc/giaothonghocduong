import { House } from "lucide-react";
import { Mascot } from "@/components/Mascot";
import { Container, LinkButton } from "@/components/ui";
import { useNoIndex } from "@/seo/useNoIndex";
import { useTx } from "@/i18n/tx";

export default function NotFound() {
  useNoIndex();
  const tx = useTx("trangPhu");
  return (
    <Container className="flex flex-col items-center gap-4 py-16 text-center">
      <Mascot mood="oops" className="h-40 w-auto" />
      <h1 className="text-3xl">{tx("Ối, lạc đường rồi!")}</h1>
      <p className="text-muted">{tx("Trang bạn tìm không tồn tại. Mình quay về trang chủ nhé.")}</p>
      <LinkButton to="/">
        <House className="size-5" aria-hidden /> {tx("Về trang chủ")}
      </LinkButton>
    </Container>
  );
}
