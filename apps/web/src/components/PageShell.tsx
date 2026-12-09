import type { ReactNode } from "react";
import CircuitBoard from "./CircuitBoard";
import Navbar from "./Navbar";
import { Footer, WhatsAppFloat } from "./sections";

export default function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <CircuitBoard />
      <Navbar />
      <main className="min-h-[70vh] pt-28 pb-12">{children}</main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
