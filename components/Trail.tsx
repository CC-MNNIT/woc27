"use client";
import { usePathname } from "next/navigation";
import { Suspense, useLayoutEffect } from "react";
import { arriveAt, watchHistory } from "@/lib/trail";

/** Remembers how people move through the site, for the way back: lib/trail.ts */
export default function Trail() {
  // Here and not inside <Suspense>, which starts later: this must hear of a step back before the router does.
  useLayoutEffect(watchHistory, []);
  return (
    <Suspense>
      <Path />
    </Suspense>
  );
}

function Path() {
  const path = usePathname();
  useLayoutEffect(() => arriveAt(path), [path]);
  return null;
}
