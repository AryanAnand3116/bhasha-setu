"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/**
 * Read-aloud via the Web Speech API.
 *
 * None of the six tribal languages has a browser TTS voice, so we speak them
 * through the closest available Indic voice (Hindi shares most of the phoneme
 * inventory for the Devanagari-written ones). It is a genuine aid for
 * pre-literate learners, not a claim of correct native prosody — which is why
 * the roadmap item is a recorded-audio pack from native speakers.
 */
export function useSpeech() {
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  // Reads a browser capability without a mount-time setState, so the server
  // renders the "unsupported" branch and the client corrects it on hydration.
  const supported = useSyncExternalStore(
    noopSubscribe,
    () => "speechSynthesis" in window,
    () => false
  );

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speak = useCallback(
    (text: string, lang = "hi-IN", id = text.slice(0, 24)) => {
      if (!("speechSynthesis" in window) || !text.trim()) return;
      window.speechSynthesis.cancel();
      if (speakingId === id) {
        setSpeakingId(null);
        return;
      }
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = 0.85; // slower - these are five-year-olds
      const voices = window.speechSynthesis.getVoices();
      const voice =
        voices.find((v) => v.lang === lang) ??
        voices.find((v) => v.lang.startsWith(lang.slice(0, 2)));
      if (voice) u.voice = voice;
      u.onend = () => setSpeakingId(null);
      u.onerror = () => setSpeakingId(null);
      setSpeakingId(id);
      window.speechSynthesis.speak(u);
    },
    [speakingId]
  );

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  return { supported, speak, stop, speakingId };
}
