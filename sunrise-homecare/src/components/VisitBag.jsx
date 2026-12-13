/* VisitBag: the login mascot, a doctor's home-visit bag on the doormat.
 *
 * Ported from Mutune's LoginTape pattern: useRive with autoBind binds the
 * artboard's default view model instance, and an imperative handle writes to
 * `rive.viewModelInstance` (read live on every call, since binding can settle
 * a tick after `rive` appears). The canvas never handles input itself: the
 * login form drives everything through the handle.
 *
 * File: public/rive/wanes-visit-bag.riv  (artboard VisitBag, machine VisitBagMachine)
 * Source: design/rive/visit-bag/ (tools/build_art.py -> tools/build_scene.py -> rive --once)
 * View model: emailText, passwordText, successText (string); role, focus, status (enum);
 * passwordVisible, asleep (bool); progress, lookX, lookY (number); keystroke (trigger).
 *
 * The runtime is loaded lazily. Reduced motion, or a load failure, keeps the
 * still SVG. Every handle call is a no-op until the view model is bound.
 */
import React, { Suspense, forwardRef, lazy, useEffect, useImperativeHandle, useRef, useState } from 'react';

const SRC = '/rive/wanes-visit-bag.riv';
const STILL = '/rive/wanes-visit-bag-still.svg';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* Built inside the dynamic import so @rive-app/react-canvas stays out of the main chunk. */
const Animated = lazy(() =>
  import('@rive-app/react-canvas').then(({ useRive, Layout, Fit, Alignment }) => {
    const layout = new Layout({ fit: Fit.Contain, alignment: Alignment.Center });

    function VisitBagRive({ apiRef, onReady, onFail }) {
      const { rive, RiveComponent } = useRive({
        src: SRC,
        artboard: 'VisitBag',
        stateMachines: 'VisitBagMachine',
        autoplay: true,
        autoBind: true,
        layout,
        onLoad: () => onReady(),
        onLoadError: () => onFail(),
      });
      apiRef.current = rive;
      return <RiveComponent className="vb-canvas" aria-hidden="true" />;
    }
    return { default: VisitBagRive };
  }),
);

const VisitBag = forwardRef(function VisitBag({ className = '', onReady }, ref) {
  const [mode, setMode] = useState(() => (prefersReducedMotion() ? 'still' : 'loading'));
  const riveRef = useRef(null);
  const vmi = () => (mode === 'still' ? null : riveRef.current?.viewModelInstance ?? null);

  useImperativeHandle(ref, () => ({
    enumv: (k, v) => { const p = vmi()?.enum(k); if (p) p.value = v; },
    bool: (k, v) => { const p = vmi()?.boolean(k); if (p) p.value = v; },
    num: (k, v) => { const p = vmi()?.number(k); if (p) p.value = v; },
    str: (k, v) => { const p = vmi()?.string(k); if (p) p.value = v; },
    fire: (k) => { vmi()?.trigger(k)?.trigger(); },
    ready: () => !!vmi(),
    /** True when the scene animates, so the page can wait for its beats. */
    live: () => mode === 'ready',
  }), [mode]);

  // Tell the page once the view model is bound (it can settle a frame after load).
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  useEffect(() => {
    if (mode !== 'ready') return undefined;
    let raf = 0;
    const check = () => {
      if (riveRef.current?.viewModelInstance) onReadyRef.current?.();
      else raf = requestAnimationFrame(check);
    };
    check();
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  return (
    <div className={`vb ${mode === 'ready' ? 'is-ready' : ''} ${className}`}>
      <img className="vb-still" src={STILL} alt="" width="560" height="760" draggable="false" />
      {mode !== 'still' && (
        <Suspense fallback={null}>
          <Animated
            apiRef={riveRef}
            onReady={() => setMode('ready')}
            onFail={() => setMode('still')}
          />
        </Suspense>
      )}
    </div>
  );
});

export default VisitBag;
