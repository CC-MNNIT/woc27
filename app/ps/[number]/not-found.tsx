import Link from "next/link";
import Leaf from "@/components/Leaf";
import PageTabs from "@/components/PageTabs";
import { psPage } from "@/content/problems-page";

export default function MissingPage() {
  return (
    <>
      <Leaf>
        <div className="ps ps-missing">
          <h1>{psPage.missing.title}</h1>
          <p>{psPage.missing.text}</p>
          <p>
            <Link className="dab-link" href="/ps" replace transitionTypes={["close"]}>
              {psPage.missing.link}
            </Link>
          </p>
        </div>
      </Leaf>
      <PageTabs />
    </>
  );
}
