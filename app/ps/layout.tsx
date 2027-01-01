import { Suspense } from "react";
import Away from "@/components/Away";
import BookStage from "@/components/BookStage";
import InlineScript from "@/components/InlineScript";
import { problems } from "@/content/problems";
import { markBeforePaint } from "@/lib/scene/book/when";

/**
 * The desk and the leather boards stay where they are while the pages on them change. On laptops they are 3D.
 * While there are no problem statements, /ps is a sleeping book instead, with a desk of its own.
 */
export default function PsLayout({ children }: LayoutProps<"/ps">) {
  if (!problems.length) return children;
  return (
    <div className="desk">
      <InlineScript code={markBeforePaint} />
      <Suspense>
        <BookStage />
      </Suspense>
      <div className="desk-candle" />
      <div className="desk-quill" />
      <div className="ps-book">{children}</div>
      <Away />
    </div>
  );
}
