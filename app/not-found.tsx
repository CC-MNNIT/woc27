import type { Metadata } from "next";
import Link from "next/link";
import { notFoundPage } from "@/content/site";

export const metadata: Metadata = { title: notFoundPage.meta.title };

export default function NotFound() {
  return (
    <div className="lost">
      <h1>{notFoundPage.title}</h1>
      <p>{notFoundPage.text}</p>
      <Link className="button" href="/">
        {notFoundPage.link}
      </Link>
    </div>
  );
}
