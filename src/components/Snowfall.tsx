import { useEffect, useRef } from 'react';

type Flake = {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  alpha: number;
};

export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !context) return;

    const flakes: Flake[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let animationId = 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const density = Math.min(
      window.innerWidth < 600 ? 52 : 88,
      Math.max(24, Math.floor((window.innerWidth * window.innerHeight) / 15000)),
    );

    const draw = (still = false) => {
      context.clearRect(0, 0, width, height);
      frame += 1;
      flakes.forEach((flake, index) => {
        if (!still && !reducedMotion.matches && frame % 2 === 0) {
          flake.y += flake.speed;
          flake.x += flake.drift + Math.sin(frame * 0.003 + index) * 0.11;
          if (flake.y > height + 4) {
            flake.y = -4;
            flake.x = Math.random() * width;
          }
          if (flake.x < -5) flake.x = width + 4;
          if (flake.x > width + 5) flake.x = -4;
        }
        context.beginPath();
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(245, 242, 229, ${flake.alpha})`;
        context.fill();
      });
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      while (flakes.length < density) {
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 0.6 + Math.random() * 1.65,
          speed: 0.25 + Math.random() * 0.66,
          drift: (Math.random() - 0.5) * 0.34,
          alpha: 0.2 + Math.random() * 0.48,
        });
      }
      flakes.length = density;
      draw(true);
    };

    const tick = () => {
      if (document.hidden || reducedMotion.matches) {
        animationId = 0;
        return;
      }
      draw();
      animationId = window.requestAnimationFrame(tick);
    };
    const handleVisibility = () => {
      if (!document.hidden && !reducedMotion.matches && animationId === 0) {
        animationId = window.requestAnimationFrame(tick);
      }
    };
    const handleMotionPreference = () => {
      if (reducedMotion.matches) {
        window.cancelAnimationFrame(animationId);
        animationId = 0;
        draw(true);
      } else if (!document.hidden && animationId === 0) {
        animationId = window.requestAnimationFrame(tick);
      }
    };

    resize();
    if (!reducedMotion.matches) animationId = window.requestAnimationFrame(tick);
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    reducedMotion.addEventListener?.('change', handleMotionPreference);
    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
      reducedMotion.removeEventListener?.('change', handleMotionPreference);
    };
  }, []);

  return <canvas ref={canvasRef} className="snow" aria-hidden="true" />;
}
