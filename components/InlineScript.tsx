"use client";

/**
 * A script that runs while the browser first reads the page, before anything is painted. It doesn't run when someone
 * arrives through a link inside the site, and React would warn about that, so there it is only text.
 */
export default function InlineScript({ code }: { code: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: code }}
    />
  );
}
