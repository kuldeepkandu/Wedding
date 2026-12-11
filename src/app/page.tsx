import SmoothScroll from "@/components/animations/SmoothScroll";
import { InvitationProvider } from "@/components/common/InvitationContext";
import MusicToggle from "@/components/common/MusicToggle";
import SectionRenderer from "@/components/common/SectionRenderer";

export default function Page() {
  return (
    <InvitationProvider>
      <SmoothScroll />
      <main>
        <SectionRenderer />
      </main>
      <MusicToggle />
    </InvitationProvider>
  );
}
