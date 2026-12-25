import RegisterBook from "@/components/register/RegisterBook";
import { problems } from "@/data/problems";
import { registerSection } from "@/data/site";
import { pretendTime } from "@/lib/registration/dates";

export default function Register() {
  return (
    <section id="register" className="place" tabIndex={-1} aria-label={registerSection.title}>
      {/* Only numbers and titles, so the form does not send every problem statement to the browser. */}
      <RegisterBook
        problems={problems.map(({ number, title }) => ({ number, title }))}
        pretendNow={pretendTime(process.env)}
      />
    </section>
  );
}
