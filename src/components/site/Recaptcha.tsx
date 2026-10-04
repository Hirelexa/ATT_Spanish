import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

// Google reCAPTCHA v2 ("I'm not a robot" checkbox), loaded on demand with explicit rendering.
// The token is verified server-side by trip-service (POST /inquiries, RECAPTCHA_SECRET_KEY).
// Without VITE_RECAPTCHA_SITE_KEY the widget is not shown and forms submit as before.

export const RECAPTCHA_SITE_KEY: string = import.meta.env.VITE_RECAPTCHA_SITE_KEY ?? "";

type Grecaptcha = {
  render: (
    el: HTMLElement,
    opts: {
      sitekey: string;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ) => number;
  reset: (widgetId?: number) => void;
};

declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
    __onRecaptchaLoad?: () => void;
  }
}

let scriptPromise: Promise<void> | null = null;

function loadRecaptcha(lang: string): Promise<void> {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    if (window.grecaptcha?.render) return resolve();
    window.__onRecaptchaLoad = () => resolve();
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?onload=__onRecaptchaLoad&render=explicit&hl=${lang}`;
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      scriptPromise = null;
      script.remove();
      reject(new Error("reCAPTCHA failed to load"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export type RecaptchaHandle = { reset: () => void };

export const Recaptcha = forwardRef<
  RecaptchaHandle,
  { lang: string; onChange: (token: string | null) => void; className?: string }
>(function Recaptcha({ lang, onChange, className }, ref) {
  const elRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<number | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useImperativeHandle(
    ref,
    () => ({
      reset() {
        if (widgetId.current !== null) window.grecaptcha?.reset(widgetId.current);
        onChangeRef.current(null);
      },
    }),
    [],
  );

  useEffect(() => {
    if (!RECAPTCHA_SITE_KEY) return;
    let cancelled = false;
    loadRecaptcha(lang)
      .then(() => {
        if (cancelled || !elRef.current || widgetId.current !== null || !window.grecaptcha) return;
        widgetId.current = window.grecaptcha.render(elRef.current, {
          sitekey: RECAPTCHA_SITE_KEY,
          callback: (token) => onChangeRef.current(token),
          "expired-callback": () => onChangeRef.current(null),
          "error-callback": () => onChangeRef.current(null),
        });
      })
      .catch(() => onChangeRef.current(null));
    return () => {
      cancelled = true;
    };
  }, [lang]);

  if (!RECAPTCHA_SITE_KEY) return null;
  return <div ref={elRef} className={className} />;
});
