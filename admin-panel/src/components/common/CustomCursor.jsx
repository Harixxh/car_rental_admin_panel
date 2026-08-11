import { useEffect, useRef } from 'react';

const CustomCursor = () => {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    // Only enable on devices with a mouse/trackpad (pointer: fine)
    if (typeof window === 'undefined' || !window.matchMedia('(pointer: fine)').matches) {
      return;
    }

    const dotEl = dotRef.current;
    const ringEl = ringRef.current;
    if (!dotEl || !ringEl) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = null;
    let isVisible = false;
    let isPointer = false;
    let isMouseDown = false;

    const render = () => {
      // Smooth linear interpolation for outer ring
      ringX += (mouseX - ringX) * 0.25;
      ringY += (mouseY - ringY) * 0.25;

      const scale = isMouseDown ? 0.8 : isPointer ? 1.6 : 1;
      const opacity = isVisible ? '1' : '0';

      // Inner dark dot
      dotEl.style.transform = `translate3d(${mouseX - 4}px, ${mouseY - 4}px, 0) scale(${isMouseDown ? 0.7 : 1})`;
      dotEl.style.opacity = opacity;

      // Outer dark ring
      ringEl.style.transform = `translate3d(${ringX - 16}px, ${ringY - 16}px, 0) scale(${scale})`;
      ringEl.style.opacity = opacity;

      rafId = requestAnimationFrame(render);
    };

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!isVisible) isVisible = true;

      const target = e.target;
      if (target) {
        isPointer = Boolean(
          target.tagName === 'BUTTON' ||
          target.tagName === 'A' ||
          target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA' ||
          target.getAttribute('role') === 'button' ||
          target.closest('button') ||
          target.closest('a') ||
          target.closest('[role="button"]') ||
          window.getComputedStyle(target).cursor === 'pointer'
        );
      }
    };

    const onMouseDown = () => {
      isMouseDown = true;
    };

    const onMouseUp = () => {
      isMouseDown = false;
    };

    const onMouseLeave = () => {
      isVisible = false;
    };

    const onMouseEnter = () => {
      isVisible = true;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave, { passive: true });
    document.addEventListener('mouseenter', onMouseEnter, { passive: true });

    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Outer Warm Orange-Yellowish Follower Ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[9999] will-change-transform opacity-0 transition-opacity duration-150 ease-out"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      >
        <div className="w-8 h-8 rounded-full border-2 border-amber-500/80 bg-amber-400/10 shadow-[0_0_12px_rgba(245,158,11,0.35)] transition-all duration-150 ease-out" />
      </div>

      {/* Inner Precision Orange-Yellow Dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[9999] will-change-transform opacity-0 transition-opacity duration-150 ease-out"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      >
        <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-orange-500 via-amber-400 to-yellow-300 shadow-md shadow-amber-500/60 ring-1 ring-white/80" />
      </div>
    </>
  );
};

export default CustomCursor;
