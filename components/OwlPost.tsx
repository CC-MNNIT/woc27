"use client";
import { useEffect, useRef, type ReactNode } from "react";
import Owl from "@/components/Owl";
import { arrive } from "@/lib/post/arrival";
import { watch } from "@/lib/post/gaze";

// The post comes once per visit. Coming back from another page finds the letters where they were.
let arrived = false;

/** The owl and the piles it brings. As HTML everything lies there finished: the arrival is added on top by script. */
export default function OwlPost({ children }: { children: ReactNode }) {
  const post = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = post.current;
    if (!box) return;
    let stopWatching = () => {};
    const land = () => {
      arrived = true;
      stopWatching = watch(box);
    };
    let stopArriving = () => {};
    if (arrived) land();
    else stopArriving = arrive(box, land);
    return () => {
      stopArriving();
      stopWatching();
    };
  }, []);

  return (
    <div ref={post} className="post">
      <Owl />
      {children}
    </div>
  );
}
