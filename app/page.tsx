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
        <Register />
        <SiteFooter />
      </div>
    </>
  );
}
