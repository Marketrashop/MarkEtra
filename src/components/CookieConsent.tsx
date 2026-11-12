
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/utils";
import {
  OPEN_SETTINGS_EVENT,
  readConsent,
  saveConsent,
  type ConsentChoices,
} from "@/lib/consent";

const CATEGORIES: {
  key: keyof ConsentChoices | "essential";
  title: string;
  description: string;
}[] = [
  {
    key: "essential",
    title: "Essential",
    description: "Login, cart, checkout and security. The store can't run without these.",
  },
  {
    key: "preferences",
    title: "Preferences",
    description: "Remembers your language, theme and currency.",
  },
  {
    key: "analytics",
    title: "Analytics",
    description: "Shows us which pages are slow or confusing so we can fix them.",
  },
  {
    key: "marketing",
    title: "Marketing",
    description: "Measures our ads and shows you offers that match what you browse.",
  },
];

const categoryVariants = {
  hidden: {
    opacity: 0,
    y: 7,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.22,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

function CookieMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 sm:h-5 sm:w-5"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="8.5" cy="11" r="1.1" fill="currentColor" />
      <circle cx="12.5" cy="16" r="1.1" fill="currentColor" />
      <circle cx="16" cy="12.5" r="1.1" fill="currentColor" />
    </svg>
  );
}

function Switch({
  checked,
  disabled,
  onChange,
  label,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange?: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--foreground)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
        checked
          ? "border-[var(--foreground)] bg-[var(--foreground)]"
          : "border-[var(--border)] bg-transparent",
        disabled && "cursor-not-allowed opacity-50"
      )}
    >
      <span
        className={cn(
          "absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full transition-all duration-200",
          checked
            ? "left-[22px] bg-[var(--background)]"
            : "left-[3px] bg-[var(--foreground)]"
        )}
      />
    </button>
  );
}

export default function CookieConsent() {
  const reduceMotion = useReducedMotion();

  const [visible, setVisible] = useState(false);
  const [customizing, setCustomizing] = useState(false);

  const [choices, setChoices] = useState<ConsentChoices>({
    preferences: false,
    analytics: false,
    marketing: false,
  });

  // Show only if the visitor hasn't decided yet
  useEffect(() => {
    const existing = readConsent();

    if (existing) {
      setChoices({
        preferences: existing.preferences,
        analytics: existing.analytics,
        marketing: existing.marketing,
      });
      return;
    }

    const timer = window.setTimeout(() => setVisible(true), 900);

    return () => window.clearTimeout(timer);
  }, []);

  // Lets a footer link reopen the banner
  useEffect(() => {
    const open = () => {
      const existing = readConsent();

      if (existing) {
        setChoices({
          preferences: existing.preferences,
          analytics: existing.analytics,
          marketing: existing.marketing,
        });
      }

      setCustomizing(true);
      setVisible(true);
    };

    window.addEventListener(OPEN_SETTINGS_EVENT, open);

    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, open);
  }, []);

  const commit = useCallback((value: ConsentChoices) => {
    saveConsent(value);
    setChoices(value);
    setVisible(false);
    setCustomizing(false);
  }, []);

  const acceptAll = () =>
    commit({
      preferences: true,
      analytics: true,
      marketing: true,
    });

  const rejectAll = () =>
    commit({
      preferences: false,
      analytics: false,
      marketing: false,
    });

  const toggle = (key: keyof ConsentChoices) => (value: boolean) =>
    setChoices((prev) => ({
      ...prev,
      [key]: value,
    }));

  const buttonBase =
    "inline-flex h-9 sm:h-11 items-center justify-center rounded-full px-3 sm:px-5 text-[12px] sm:text-[14px] font-semibold transition-colors duration-200 " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--foreground)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]";

  const buttonMotion = {
    whileHover: reduceMotion ? undefined : { y: -1 },
    whileTap: reduceMotion ? undefined : { scale: 0.975 },
    transition: {
      type: "spring" as const,
      stiffness: 400,
      damping: 25,
    },
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.section
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-title"
          aria-describedby="cookie-desc"
          initial={
            reduceMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  y: 22,
                  scale: 0.965,
                  filter: "blur(8px)",
                }
          }
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            filter: "blur(0px)",
          }}
          exit={
            reduceMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  y: 12,
                  scale: 0.985,
                  filter: "blur(4px)",
                }
          }
          transition={
            reduceMotion
              ? { duration: 0.15 }
              : {
                  type: "spring",
                  stiffness: 260,
                  damping: 28,
                  mass: 0.85,
                  opacity: {
                    duration: 0.25,
                    ease: "easeOut",
                  },
                  filter: {
                    duration: 0.3,
                  },
                }
          }
          translate="no"
          className={cn(
            "fixed bottom-2.5 left-2.5 right-2.5 z-[70] sm:bottom-6 sm:left-6 sm:right-auto sm:w-[440px]",
            "max-h-[calc(100dvh-1.25rem)] overflow-y-auto rounded-[22px] sm:rounded-3xl",
            "border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]",
            "shadow-[0_30px_80px_-20px_rgba(0,0,0,0.45)]"
          )}
        >
          <div className="p-3.5 sm:p-6">

            {/* Header */}
            <div className="flex items-start gap-4">
              <motion.span
                initial={reduceMotion ? false : { scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  delay: reduceMotion ? 0 : 0.1,
                  type: "spring",
                  stiffness: 300,
                  damping: 20,
                }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] sm:h-10 sm:w-10"
              >
                <CookieMark />
              </motion.span>

              <div className="min-w-0">
                <h2
                  id="cookie-title"
                  className="text-[15px] font-semibold leading-snug tracking-tight sm:text-[17px]"
                >
                  Cookies on MarkEtra
                </h2>

                <p
                  id="cookie-desc"
                  className="mt-1 text-[12px] leading-[1.55] opacity-70 sm:mt-1.5 sm:text-[13.5px] sm:leading-relaxed"
                >
                  We use essential cookies to keep your cart and account working.
                  With your OK, we also use analytics and marketing cookies to
                  improve the store and show offers you&apos;ll care about. You can
                  change this anytime. Read our{" "}
                  <Link
                    href="/Privacy"
                    className="font-medium underline underline-offset-4 opacity-100 hover:opacity-80"
                  >
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
            </div>

            {/* Customization panel */}
            <AnimatePresence initial={false}>
              {customizing && (
                <motion.div
                  key="panel"
                  initial={{
                    height: 0,
                    opacity: 0,
                    y: -5,
                  }}
                  animate={{
                    height: "auto",
                    opacity: 1,
                    y: 0,
                  }}
                  exit={{
                    height: 0,
                    opacity: 0,
                    y: -5,
                  }}
                  transition={
                    reduceMotion
                      ? { duration: 0.12 }
                      : {
                          height: {
                            type: "spring",
                            stiffness: 260,
                            damping: 28,
                          },
                          opacity: {
                            duration: 0.22,
                          },
                          y: {
                            duration: 0.25,
                            ease: [0.22, 1, 0.36, 1],
                          },
                        }
                  }
                  className="overflow-hidden"
                >
                  <motion.ul
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    variants={{
                      hidden: {},
                      visible: {
                        transition: {
                          staggerChildren: reduceMotion ? 0 : 0.055,
                          delayChildren: reduceMotion ? 0 : 0.05,
                        },
                      },
                    }}
                    className="mt-3 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] sm:mt-5 sm:rounded-2xl"
                  >
                    {CATEGORIES.map((c) => {
                      const isEssential = c.key === "essential";

                      return (
                        <motion.li
                          key={c.key}
                          variants={categoryVariants}
                          className="flex items-center gap-3 px-3 py-2.5 sm:gap-4 sm:px-4 sm:py-3.5"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-[14px] font-semibold">
                              {c.title}
                            </p>

                            <p className="mt-0.5 text-[12.5px] leading-snug opacity-65">
                              {c.description}
                            </p>
                          </div>

                          <Switch
                            label={c.title}
                            disabled={isEssential}
                            checked={
                              isEssential
                                ? true
                                : choices[c.key as keyof ConsentChoices]
                            }
                            onChange={
                              isEssential
                                ? undefined
                                : toggle(c.key as keyof ConsentChoices)
                            }
                          />
                        </motion.li>
                      );
                    })}
                  </motion.ul>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Action buttons */}
            <div
              className={cn(
                "mt-3.5 grid gap-2 sm:mt-5 sm:gap-2.5",
                customizing ? "grid-cols-2" : "grid-cols-1"
              )}
            >
              {customizing ? (
                <>
                  <motion.button
                    type="button"
                    onClick={() => setCustomizing(false)}
                    {...buttonMotion}
                    className={cn(
                      buttonBase,
                      "border-[1.5px] border-[var(--border)] hover:border-[var(--foreground)]"
                    )}
                  >
                    Back
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={() => commit(choices)}
                    {...buttonMotion}
                    className={cn(
                      buttonBase,
                      "bg-[var(--foreground)] text-[var(--background)] hover:opacity-90"
                    )}
                  >
                    Save choices
                  </motion.button>
                </>
              ) : (
                <>
                  <motion.button
                    type="button"
                    onClick={rejectAll}
                    {...buttonMotion}
                    className={cn(
                      buttonBase,
                      "border-[1.5px] border-[var(--border)] hover:border-[var(--foreground)]"
                    )}
                  >
                    Reject non-essential
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={acceptAll}
                    {...buttonMotion}
                    className={cn(
                      buttonBase,
                      "order-first bg-[var(--foreground)] text-[var(--background)] hover:opacity-90"
                    )}
                  >
                    Accept all
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={() => setCustomizing(true)}
                    {...buttonMotion}
                    className={cn(
                      buttonBase,
                      "h-8 sm:h-10 text-[12px] sm:text-[13.5px] underline underline-offset-4 opacity-80 hover:opacity-100"
                    )}
                  >
                    Customize
                  </motion.button>
                </>
              )}
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
