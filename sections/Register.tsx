import ShutBook from "@/components/register/ShutBook";
import { registerSection } from "@/content/registration";
import { pretendTime } from "@/lib/registration/dates";

export default function Register() {
  return (
    <section id="register" className="place" tabIndex={-1} aria-label={registerSection.title}>
      <ShutBook redirectTo="/dashboard" pretendNow={pretendTime(process.env)} />
    </section>
  );
}
