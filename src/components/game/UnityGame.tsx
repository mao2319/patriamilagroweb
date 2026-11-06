"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { listenGameEvents, type GameEvent } from "@/lib/unityBridge";
import type { Dictionary } from "@/i18n/dictionaries";

// Carga el build WebGL de Unity dentro de la página (sin enviar al usuario a
// la página técnica de Unity). El progreso es el que reporta Unity, sin
// inventar porcentajes. Si el navegador no soporta WebGL 2, lo dice y no carga.

interface UnityInstance {
  Quit(): Promise<void>;
}

declare global {
  interface Window {
    createUnityInstance?: (canvas: HTMLCanvasElement, config: Record<string, unknown>, onProgress: (progress: number) => void) => Promise<UnityInstance>;
  }
}

type Status = "loading" | "ready" | "error";

const BUILD_NAME = "firme";
const SLOW_AFTER_MS = 25_000;
const MAX_TOUCH_PIXEL_RATIO = 1.5;

let webgl2: boolean | null = null;

function supportsWebGL2(): boolean {
  if (webgl2 === null) {
    try {
      webgl2 = Boolean(document.createElement("canvas").getContext("webgl2"));
    } catch {
      webgl2 = false;
    }
  }
  return webgl2;
}

const noSubscribe = () => () => undefined;

// Celular o tableta (el dedo es el puntero principal).
const isTouch = () => window.matchMedia?.("(pointer: coarse)").matches ?? false;
// iPhone y iPad (también Chrome y Edge, que ahí usan el motor de Safari).
const isAppleMobile = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
// Abierto como app desde la pantalla de inicio (sin barras del navegador).
const isInstalled = () =>
  window.matchMedia?.("(display-mode: fullscreen)").matches ||
  window.matchMedia?.("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;
const INSTALL_HINT_KEY = "firme:install-hint";
const installHintSeen = () => {
  try {
    return localStorage.getItem(INSTALL_HINT_KEY) === "1";
  } catch {
    return false;
  }
};

// Cambios de tamaño de la ventana (al girar, o cuando Safari esconde o muestra sus barras).
const subscribeResize = (onChange: () => void) => {
  window.addEventListener("resize", onChange);
  window.visualViewport?.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("resize", onChange);
    window.visualViewport?.removeEventListener("resize", onChange);
  };
};
// En horizontal, las barras de Safari se ven si la ventana es más baja que la pantalla
// (en iPhone, screen.width es siempre el lado corto).
const browserBarsShowing = () => {
  if (window.innerWidth <= window.innerHeight) return false;
  const shortSide = Math.min(screen.width, screen.height);
  return window.innerHeight < shortSide - 24;
};

type FullscreenElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type LockableOrientation = ScreenOrientation & { lock?: (orientation: string) => Promise<void> };

/**
 * Pone el marco del juego en pantalla completa y, en el celular, en horizontal.
 * Devuelve false si el navegador no tiene pantalla completa para elementos
 * (Safari en iPhone): entonces el juego se expande a toda la ventana.
 */
async function enterFullscreen(frame: FullscreenElement): Promise<boolean> {
  try {
    if (frame.requestFullscreen) await frame.requestFullscreen({ navigationUI: "hide" });
    else if (frame.webkitRequestFullscreen) await frame.webkitRequestFullscreen();
    else return false;
  } catch {
    return false;
  }
  try {
    await (screen.orientation as LockableOrientation | undefined)?.lock?.("landscape");
  } catch {
    // Algunos navegadores no dejan fijar la orientación: el aviso de girar el teléfono sigue.
  }
  return true;
}

interface UnityGameProps {
  t: Dictionary;
  buildUrl: string;
  /** Huella de la build: evita que el navegador mezcle archivos de builds distintas. */
  buildVersion?: string;
  onGameEvent?: (event: GameEvent) => void;
}

export default function UnityGame({ t, buildUrl, buildVersion, onGameEvent }: UnityGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  // Sin pantalla completa del navegador (iPhone): el juego ocupa toda la ventana.
  const [expanded, setExpanded] = useState(false);
  // En el celular, al cargar, se ofrece entrar a pantalla completa (necesita un toque).
  const touch = useSyncExternalStore(noSubscribe, isTouch, () => false);
  const [offerFullscreen, setOfferFullscreen] = useState(true);
  // Dónde está el juego (lo avisa Unity): en el lobby el celular puede ir vertical.
  const [scene, setScene] = useState<"lobby" | "level">("lobby");
  const instanceRef = useRef<UnityInstance | null>(null);
  // En el servidor se asume soporte; en el navegador se comprueba de verdad.
  const supported = useSyncExternalStore(noSubscribe, supportsWebGL2, () => true);
  const [status, setStatus] = useState<Status>("loading");
  const [progress, setProgress] = useState(0);
  const [slow, setSlow] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // En iPhone la página no puede quitar las barras de Safari: se explica cómo instalar el juego.
  const appleMobile = useSyncExternalStore(noSubscribe, isAppleMobile, () => false);
  const installed = useSyncExternalStore(noSubscribe, isInstalled, () => false);
  const hintSeen = useSyncExternalStore(noSubscribe, installHintSeen, () => true);
  const [hintClosed, setHintClosed] = useState(false);
  // Truco de Safari en iPhone (como en los portales de juegos web): en horizontal, al
  // deslizar la página hacia arriba Safari esconde sus barras. Mientras se vean, se pide
  // deslizar; al esconderse, el juego queda a toda la pantalla.
  const barsShowing = useSyncExternalStore(subscribeResize, browserBarsShowing, () => false);
  const closeHint = useCallback(() => {
    setHintClosed(true);
    try {
      localStorage.setItem(INSTALL_HINT_KEY, "1");
    } catch {
      // Sin almacenamiento (modo privado): solo se cierra por ahora.
    }
  }, []);

  useEffect(() => {
    if (!onGameEvent) return;
    return listenGameEvents(onGameEvent);
  }, [onGameEvent]);

  useEffect(
    () =>
      listenGameEvents((event) => {
        if (event.type === "scene") setScene(event.scene);
      }),
    [],
  );

  useEffect(() => {
    if (!supported) return;
    let cancelled = false;
    const slowTimer = window.setTimeout(() => setSlow(true), SLOW_AFTER_MS);

    const version = buildVersion ? `?v=${buildVersion}` : "";
    const script = document.createElement("script");
    script.src = `${buildUrl}/Build/${BUILD_NAME}.loader.js${version}`;
    script.async = true;
    script.onerror = () => !cancelled && setStatus("error");
    script.onload = () => {
      const canvas = canvasRef.current;
      if (cancelled || !canvas || !window.createUnityInstance) {
        if (!cancelled) setStatus("error");
        return;
      }
      window
        .createUnityInstance(
          canvas,
          {
            dataUrl: `${buildUrl}/Build/${BUILD_NAME}.data.br${version}`,
            frameworkUrl: `${buildUrl}/Build/${BUILD_NAME}.framework.js.br${version}`,
            codeUrl: `${buildUrl}/Build/${BUILD_NAME}.wasm.br${version}`,
            streamingAssetsUrl: `${buildUrl}/StreamingAssets`,
            companyName: "Capital Games",
            productName: "Firme por la Patria",
            productVersion: "0.1",
            // En el celular se limita la resolución: las pantallas de densidad 3
            // obligan a dibujar 9 veces más píxeles que a densidad 1 y el juego se traba.
            ...(isTouch() ? { devicePixelRatio: Math.min(window.devicePixelRatio || 1, MAX_TOUCH_PIXEL_RATIO) } : {}),
            // Sin el banner de errores de Unity: el portal muestra los suyos.
            showBanner: () => undefined,
          },
          (value) => !cancelled && setProgress(value),
        )
        .then((instance) => {
          if (cancelled) {
            void instance.Quit();
            return;
          }
          instanceRef.current = instance;
          setStatus("ready");
          canvas.focus();
        })
        .catch(() => !cancelled && setStatus("error"));
    };
    document.body.appendChild(script);

    return () => {
      cancelled = true;
      window.clearTimeout(slowTimer);
      script.remove();
      const instance = instanceRef.current;
      instanceRef.current = null;
      if (instance) void instance.Quit().catch(() => undefined);
    };
  }, [buildUrl, buildVersion, attempt, supported]);

  const retry = useCallback(() => {
    setStatus("loading");
    setProgress(0);
    setSlow(false);
    setAttempt((value) => value + 1);
  }, []);
  const fullscreen = useCallback(async () => {
    setOfferFullscreen(false);
    const frame = frameRef.current;
    if (!frame) return;
    if (!(await enterFullscreen(frame))) setExpanded(true);
    canvasRef.current?.focus();
  }, []);
  const exitExpanded = useCallback(() => setExpanded(false), []);

  // Al empezar a jugar en el celular, el juego pasa solo a pantalla completa y
  // horizontal. El navegador exige un toque: se hace con el siguiente toque en el
  // juego (en iPhone, que no tiene pantalla completa, se expande de una vez).
  useEffect(() => {
    if (scene !== "level" || !touch || status !== "ready") return;
    if (document.fullscreenElement || expanded) return;
    const frame = frameRef.current;
    if (!frame) return;
    const element = frame as FullscreenElement;
    if (!element.requestFullscreen && !element.webkitRequestFullscreen) {
      setExpanded(true);
      return;
    }
    // Si el toque que abrió el mapa (en el lobby) todavía vale como gesto del usuario,
    // pasa a pantalla completa ya: así el primer toque en el nivel va directo al
    // joystick y no se pierde en el cambio de tamaño.
    const activation = (navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation;
    if (activation?.isActive) {
      const now = window.setTimeout(() => void fullscreen(), 0);
      return () => window.clearTimeout(now);
    }
    const onTouch = () => void fullscreen();
    frame.addEventListener("pointerup", onTouch, { once: true });
    return () => frame.removeEventListener("pointerup", onTouch);
  }, [scene, touch, status, expanded, fullscreen]);

  const swipeToHideBars = expanded && appleMobile && !installed && barsShowing;

  // Expandido, la página no se desplaza por detrás (salvo para el truco de deslizar:
  // ahí sí se desplaza, y al esconderse las barras queda quieta donde quedó).
  useEffect(() => {
    if (!expanded || swipeToHideBars) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [expanded, swipeToHideBars]);
  useEffect(() => {
    if (expanded && !appleMobile) window.scrollTo(0, 0);
  }, [expanded, appleMobile]);

  return (
    <div className="flex w-full flex-col gap-3">
      <div
        ref={frameRef}
        className={
          expanded
            ? // Respeta la muesca y la barra de inicio del iPhone acostado (los controles no quedan debajo).
              "fixed inset-0 z-50 h-[100dvh] w-screen overflow-hidden bg-black pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)]"
            : `relative aspect-video max-h-[100svh] w-full overflow-hidden rounded-2xl bg-black [&:fullscreen]:aspect-auto [&:fullscreen]:max-h-none [&:fullscreen]:rounded-none ${
                // El lobby se puede ver en vertical en el celular: el marco ocupa la pantalla.
                scene === "lobby" ? "pointer-coarse:portrait:aspect-auto pointer-coarse:portrait:h-[100svh]" : ""
              }`
        }
      >
        {supported && (
          <canvas
            key={attempt}
            ref={canvasRef}
            id="unity-canvas"
            tabIndex={0}
            aria-label={t.play.canvasLabel}
            className="block h-full w-full touch-none outline-none"
            onPointerDown={(event) => event.currentTarget.focus()}
          />
        )}

        {supported && status === "loading" ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-surface p-6 text-center" role="status" aria-live="polite">
            <p className="text-lg font-semibold">{t.play.loading}</p>
            <div className="h-3 w-full max-w-sm overflow-hidden rounded-full bg-background" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
              <div className="h-full bg-accent transition-[width]" style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
            <p className="text-sm text-muted">{Math.round(progress * 100)}%</p>
            {slow && <p className="max-w-md text-sm text-muted">{t.play.loadingSlow}</p>}
          </div>
        ) : null}

        {status === "error" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-surface p-6 text-center" role="alert">
            <p className="max-w-md text-lg">{t.play.error}</p>
            <button type="button" onClick={retry} className="min-h-12 rounded-full bg-accent px-6 font-bold text-accent-ink">
              {t.play.retry}
            </button>
          </div>
        )}

        {!supported && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface p-6 text-center" role="alert">
            <p className="max-w-md text-lg">{t.play.unsupported}</p>
          </div>
        )}

        {status === "ready" && touch && offerFullscreen && !expanded && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 p-6">
            <button type="button" onClick={fullscreen} className="min-h-14 rounded-full bg-accent px-8 text-lg font-bold text-accent-ink shadow-lg">
              {t.play.fullscreenTap}
            </button>
          </div>
        )}

        {expanded && (
          <button
            type="button"
            onClick={exitExpanded}
            aria-label={t.play.exitFullscreen}
            className="absolute left-2 top-2 z-10 grid size-10 place-items-center rounded-full bg-black/50 text-xl font-bold text-white"
          >
            ×
          </button>
        )}

        {/* iPhone en horizontal con las barras de Safari a la vista: deslizar hacia arriba las esconde. */}
        {swipeToHideBars && status === "ready" && (
          <div className="absolute inset-0 z-30 flex touch-pan-y flex-col items-center justify-center gap-3 bg-black/65 text-center text-white">
            <span aria-hidden="true" className="animate-bounce text-5xl leading-none">
              ↑
            </span>
            <p className="max-w-sm text-lg font-bold">{t.play.swipeUp}</p>
          </div>
        )}

        {/* iPhone sin instalar: cómo jugar sin las barras de Safari (una sola vez). */}
        {status === "ready" && appleMobile && !installed && !hintSeen && !hintClosed && (
          <div className="absolute inset-x-0 top-2 z-20 flex justify-center px-14">
            <p role="status" className="flex items-center gap-3 rounded-xl bg-black/80 px-4 py-2 text-sm text-white shadow-lg">
              <span>{t.play.installHint}</span>
              <button type="button" onClick={closeHint} className="min-h-9 shrink-0 rounded-lg bg-accent px-3 font-bold text-accent-ink">
                {t.play.installHintClose}
              </button>
            </p>
          </div>
        )}

        {/* Jugando, en el celular el juego va en horizontal (el lobby se puede ver vertical). */}
        {scene === "level" && (
          <div className="pointer-events-none absolute inset-0 hidden items-center justify-center bg-background/95 p-6 text-center text-lg font-semibold pointer-coarse:portrait:flex">
            {t.play.rotate}
          </div>
        )}
      </div>

      {swipeToHideBars && <div aria-hidden="true" className="h-[120vh]" />}

      {status === "ready" && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
          <span>{t.play.focusHint}</span>
          <button type="button" onClick={fullscreen} className="min-h-11 rounded-full border border-foreground/30 px-5 font-semibold text-foreground">
            {t.play.fullscreen}
          </button>
        </div>
      )}
    </div>
  );
}
