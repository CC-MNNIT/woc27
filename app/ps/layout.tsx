/** The desk and the leather boards stay where they are while the pages on them change. */
export default function PsLayout({ children }: LayoutProps<"/ps">) {
  return (
    <div className="desk">
      <div className="desk-candle" />
      <div className="desk-quill" />
      <div className="book">{children}</div>
    </div>
  );
}
