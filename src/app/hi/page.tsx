import type { Metadata } from "next";
import SmoothScroll from "@/components/animations/SmoothScroll";
import { InvitationProvider } from "@/components/common/InvitationContext";
import MusicToggle from "@/components/common/MusicToggle";
import SectionRenderer from "@/components/common/SectionRenderer";

export const metadata: Metadata = {
  title: "कुलदीप कुमार कान्दू एवं बंदना मद्धेशिया — विवाह निमंत्रण",
  description: "कुलदीप कुमार कान्दू एवं बंदना मद्धेशिया के शुभ विवाह समारोह में सादर आमंत्रित हैं।",
  openGraph: {
    title: "कुलदीप कुमार कान्दू एवं बंदना मद्धेशिया — विवाह निमंत्रण",
    description: "कुलदीप कुमार कान्दू एवं बंदना मद्धेशिया के शुभ विवाह समारोह में सादर आमंत्रित हैं।",
    locale: "hi_IN",
  },
};

export default function HindiPage() {
  return (
    <InvitationProvider locale="hi">
      <SmoothScroll />
      <main>
        <SectionRenderer />
      </main>
      <MusicToggle />
    </InvitationProvider>
  );
}
