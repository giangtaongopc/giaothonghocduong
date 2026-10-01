import { House } from "lucide-react";
import { Mascot } from "@/components/Mascot";
import { Container, LinkButton } from "@/components/ui";

export default function NotFound() {
  return (
    <Container className="flex flex-col items-center gap-4 py-16 text-center">
      <Mascot mood="oops" className="h-40 w-auto" />
      <h1 className="text-3xl">Ối, lạc đường rồi!</h1>
      <p className="text-muted">Trang bạn tìm không tồn tại. Mình quay về trang chủ nhé.</p>
      <LinkButton to="/">
        <House className="size-5" aria-hidden /> Về trang chủ
      </LinkButton>
    </Container>
  );
}
