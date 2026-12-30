import { Suspense } from "react";
import Away from "@/components/Away";
import BookStage from "@/components/BookStage";
import InlineScript from "@/components/InlineScript";
import { markBeforePaint } from "@/lib/scene/book/when";

/** The desk and the leather boards stay where they are while the pages on them change. On laptops they are 3D. */
export default function PsLayout({ children }: LayoutProps<"/ps">) {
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
