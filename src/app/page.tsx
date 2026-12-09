import { getCurrentUser, toPublicUser } from "@/lib/data";
import Header from "@/components/ui/Header";
import SmoothScroll from "@/components/landing/SmoothScroll";
import Hero from "@/components/landing/Hero";
import Marquee from "@/components/landing/Marquee";
import What from "@/components/landing/What";
import PanelShowcase from "@/components/landing/PanelShowcase";
import Steps from "@/components/landing/Steps";
import Features from "@/components/landing/Features";
import Faq from "@/components/landing/Faq";
import Cta from "@/components/landing/Cta";

export const dynamic = "force-dynamic";

export default async function Home() {
  const u = await getCurrentUser();
  const pu = u ? toPublicUser(u) : null;
  return (
    <div className="landing grain">
      <SmoothScroll />
      <Header user={pu ? { name: pu.name, avatar: pu.avatar } : null} />
      <main>
        <Hero />
        <Marquee />
        <What />
        <PanelShowcase />
        <Steps />
        <Features />
        <Faq />
        <Cta />
      </main>
    </div>
  );
}
