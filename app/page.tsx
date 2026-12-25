import Castle from "@/sections/Castle";
import Events from "@/sections/Events";
import Faq from "@/sections/Faq";
import Register from "@/sections/Register";
import SiteFooter from "@/sections/SiteFooter";
import Timeline from "@/sections/Timeline";

export default function Home() {
  return (
    <>
      <div className="sky">
        <Castle />
        <Events />
        <Timeline />
        <Faq />
      </div>
      <div className="sunrise">
        {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
        <img className="sunrise-picture" src="/art/sunrise.webp" alt="" width={1920} height={1330} loading="lazy" decoding="async" />
        <Register />
        <SiteFooter />
      </div>
    </>
  );
}
