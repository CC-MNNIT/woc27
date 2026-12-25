"use client";
import { useEffect, useRef } from "react";

const HOVERABLE = "a, button, summary";
const SPOTLIT = ".challenge-card, .member, .rule-grid li, .patron-grid li";

export default function WandCursor() {
  const wand = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;

    const root = document.documentElement;
    const layer = canvas.current!;
    const dot = wand.current!;
    const halo = ring.current!;
    const ctx = layer.getContext("2d")!;
    let sparks: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
    let frame = 0;
    let follow = 0;
    const pointer = { x: 0, y: 0 };
    const trail = { x: 0, y: 0 };

    // the ring eases toward the pointer, then the loop sleeps
    const chase = () => {
      trail.x += (pointer.x - trail.x) * 0.18;
      trail.y += (pointer.y - trail.y) * 0.18;
      halo.style.translate = `${trail.x}px ${trail.y}px`;
      const moving = Math.hypot(pointer.x - trail.x, pointer.y - trail.y) > 0.3;
      follow = moving ? requestAnimationFrame(chase) : 0;
    };

    const resize = () => {
      layer.width = innerWidth;
      layer.height = innerHeight;
    };

    const draw = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      sparks = sparks.filter((spark) => (spark.life -= 0.025) > 0);
      for (const spark of sparks) {
        spark.x += spark.vx;
        spark.y += spark.vy += 0.03;
        ctx.fillStyle = `rgba(233, 197, 112, ${spark.life})`;
        ctx.beginPath();
        ctx.arc(spark.x, spark.y, 1.4 * spark.life, 0, Math.PI * 2);
        ctx.fill();
      }
      frame = sparks.length ? requestAnimationFrame(draw) : 0;
    };

    const emit = (x: number, y: number, count: number, speed: number) => {
      for (let i = 0; i < count; i++) {
        sparks.push({ x, y, vx: (Math.random() - 0.5) * speed, vy: (Math.random() - 0.5) * speed, life: 1 });
      }
      frame ||= requestAnimationFrame(draw);
    };

    const move = ({ clientX: x, clientY: y, target: node }: PointerEvent) => {
      const target = node as Element;
      root.classList.add("has-wand");
      dot.style.translate = `${x}px ${y}px`;
      Object.assign(pointer, { x, y });
      follow ||= requestAnimationFrame(chase);
      const hovering = Boolean(target.closest(HOVERABLE));
      dot.classList.toggle("is-hovering", hovering);
      halo.classList.toggle("is-hovering", hovering);
      const card = target.closest<HTMLElement>(SPOTLIT);
      if (card) {
        const box = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${x - box.left}px`);
        card.style.setProperty("--my", `${y - box.top}px`);
      }
      if (Math.random() < 0.35) emit(x, y, 1, 0.5);
    };

    const cast = ({ clientX, clientY }: PointerEvent) => emit(clientX, clientY, 14, 3.5);
    const leave = () => root.classList.remove("has-wand");

    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", move);
    addEventListener("pointerdown", cast);
    root.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(follow);
      leave();
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", cast);
      root.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div aria-hidden="true">
      <canvas ref={canvas} className="spark-layer" />
      <div ref={ring} className="cursor-ring" />
      <div ref={wand} className="wand">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#e3c88e">
          <path d="M12 0l2.2 9.8L24 12l-9.8 2.2L12 24l-2.2-9.8L0 12l9.8-2.2z" />
        </svg>
      </div>
    </div>
  );
}
