import { useEffect, useRef } from "react";
import { useReducedMotion } from "./motion";

const LAND: [number, number][][] = [
  [
    [22, 27],
    [32, 36],
    [45, 50],
  ],
  [
    [9, 18],
    [21, 27],
    [46, 50],
  ],
  [
    [3, 6],
    [7, 12],
    [14, 19],
    [21, 26],
    [33, 35],
    [36, 59],
  ],
  [
    [2, 7],
    [7, 20],
    [21, 25],
    [26, 27],
    [31, 35],
    [35, 59],
  ],
  [
    [4, 7],
    [8, 12],
    [16, 21],
    [22, 23],
    [30, 34],
    [34, 57],
  ],
  [
    [8, 12],
    [15, 19],
    [29, 29],
    [30, 36],
    [36, 56],
    [56, 57],
  ],
  [
    [8, 20],
    [29, 30],
    [30, 38],
    [38, 52],
    [53, 53],
  ],
  [
    [9, 19],
    [29, 35],
    [37, 37],
    [38, 51],
    [53, 54],
  ],
  [
    [9, 18],
    [28, 30],
    [32, 32],
    [33, 37],
    [39, 50],
    [52, 52],
    [53, 54],
  ],
  [
    [10, 17],
    [28, 35],
    [35, 41],
    [41, 44],
    [43, 51],
    [52, 53],
  ],
  [
    [10, 16],
    [16, 16],
    [27, 36],
    [36, 40],
    [40, 43],
    [43, 45],
    [45, 51],
  ],
  [
    [11, 15],
    [27, 35],
    [36, 40],
    [41, 45],
    [45, 50],
    [50, 50],
  ],
  [
    [12, 15],
    [16, 17],
    [26, 36],
    [37, 39],
    [42, 44],
    [46, 48],
    [50, 50],
  ],
  [
    [14, 16],
    [26, 37],
    [37, 38],
    [42, 43],
    [46, 48],
    [50, 50],
  ],
  [
    [15, 17],
    [17, 21],
    [26, 38],
    [43, 43],
    [46, 47],
    [50, 51],
  ],
  [
    [17, 22],
    [28, 37],
    [46, 47],
    [49, 50],
  ],
  [
    [17, 23],
    [31, 37],
    [46, 47],
    [49, 50],
    [51, 51],
    [53, 55],
  ],
  [
    [17, 24],
    [31, 37],
    [48, 49],
    [53, 55],
  ],
  [
    [17, 24],
    [32, 37],
    [52, 53],
  ],
  [
    [18, 24],
    [32, 37],
    [38, 38],
    [50, 54],
  ],
  [
    [19, 23],
    [32, 36],
    [38, 38],
    [49, 55],
  ],
  [
    [19, 22],
    [32, 35],
    [49, 55],
  ],
  [
    [19, 21],
    [33, 35],
    [49, 55],
  ],
  [
    [19, 21],
    [50, 54],
    [58, 58],
  ],
  [
    [18, 20],
    [54, 54],
    [58, 59],
  ],
  [
    [18, 19],
    [57, 58],
  ],
  [[18, 19]],
  [[18, 18]],
];

const COLS = 60;
const SUB = 2;

function landDots() {
  const dots: { x: number; y: number }[] = [];
  LAND.forEach((ranges, row) => {
    ranges.forEach(([from, to]) => {
      for (let col = from; col <= to; col += 1) {
        for (let sy = 0; sy < SUB; sy += 1) {
          for (let sx = 0; sx < SUB; sx += 1) {
            dots.push({ x: col * SUB + sx, y: row * SUB + sy });
          }
        }
      }
    });
  });
  return dots;
}

const DOTS = landDots();
const GRID_W = COLS * SUB;
const GRID_H = LAND.length * SUB;

export function WorldDots() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let running = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);
      const step = Math.min(width / GRID_W, height / GRID_H);
      const offsetX = (width - step * GRID_W) / 2;
      const offsetY = (height - step * GRID_H) / 2;
      const radius = Math.max(1, step * 0.3);
      const t = time / 1000;
      for (const dot of DOTS) {
        const wave = reduced
          ? 0
          : Math.max(0, Math.sin(dot.x * 0.09 + dot.y * 0.05 - t * 1.1)) ** 6;
        context.globalAlpha = 0.16 + wave * 0.5;
        context.beginPath();
        context.arc(
          offsetX + dot.x * step + step / 2,
          offsetY + dot.y * step + step / 2,
          radius * (1 + wave * 0.35),
          0,
          Math.PI * 2,
        );
        context.fill();
      }
    };

    const loop = (time: number) => {
      draw(time);
      if (running) frame = requestAnimationFrame(loop);
    };

    context.fillStyle = "#ffffff";
    resize();
    draw(0);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      context.fillStyle = "#ffffff";
      draw(performance.now());
    });
    resizeObserver.observe(canvas);

    const visibility = new IntersectionObserver(([entry]) => {
      const next = !!entry?.isIntersecting && !reduced;
      if (next && !running) {
        running = true;
        frame = requestAnimationFrame(loop);
      } else if (!next) {
        running = false;
        cancelAnimationFrame(frame);
      }
    });
    visibility.observe(canvas);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-x-0 inset-y-4 mx-auto h-[calc(100%-2rem)] w-full max-w-[1180px]"
      aria-hidden
    />
  );
}
