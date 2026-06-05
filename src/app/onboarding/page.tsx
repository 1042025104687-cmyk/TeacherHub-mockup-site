"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Cookies from "js-cookie";
import styles from "./page.module.css";
import type { UserLevel, UserPrefs } from "@/lib/content";

const COMMON_TEXTS = [
  "Macbeth",
  "King Lear",
  "Hamlet",
  "Othello",
  "1984",
  "The Handmaid's Tale",
  "Philadelphia, Here I Come!",
  "A Doll's House",
  "The Great Gatsby",
  "Wuthering Heights",
  "Sive",
  "Room",
  "Frankenstein",
  "Of Mice and Men",
  "The Outsiders",
  "Trash",
  "Blood Brothers",
  "Hunt for the Wilderpeople"
];

function OnboardingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState<1 | 2>(1);
  
  const [level, setLevel] = useState<UserLevel | null>(null);
  const [texts, setTexts] = useState<string[]>([]);

  // Load existing preferences if any
  useEffect(() => {
    const cookie = Cookies.get("user_prefs");
    if (cookie) {
      try {
        const prefs: UserPrefs = JSON.parse(cookie);
        if (prefs.level) setLevel(prefs.level);
        if (prefs.texts) setTexts(prefs.texts);
      } catch (e) {}
    }
  }, []);

  const handleLevelSelect = (lvl: UserLevel) => {
    setLevel(lvl);
  };

  const toggleText = (text: string) => {
    setTexts(prev => 
      prev.includes(text) ? prev.filter(t => t !== text) : [...prev, text]
    );
  };

  const handleNext = () => {
    if (step === 1 && level) {
      setStep(2);
    }
  };

  const handleFinish = () => {
    if (!level) return;
    
    const prefs: UserPrefs = { level, texts };
    Cookies.set("user_prefs", JSON.stringify(prefs), { expires: 365, path: "/" });

    const returnTo = searchParams.get("returnTo") || "/";
    router.push(returnTo);
    router.refresh();
  };

  return (
    <div className={styles.onboardingCard}>
      {step === 1 && (
        <div className={styles.stepContainer}>
          <div className={styles.header}>
            <div className={styles.icon}>🎓</div>
            <h1 className={styles.title}>Welcome to Enda's Notes</h1>
            <p className={styles.subtitle}>Let's tailor your experience.</p>
          </div>
          
          <h2 className={styles.stepTitle}>What level are you studying?</h2>
          <div className={styles.optionsGrid}>
            <button 
              className={`${styles.optionBtn} ${level === "Higher" ? styles.selected : ""}`}
              onClick={() => handleLevelSelect("Higher")}
            >
              Higher Level
            </button>
            <button 
              className={`${styles.optionBtn} ${level === "Ordinary" ? styles.selected : ""}`}
              onClick={() => handleLevelSelect("Ordinary")}
            >
              Ordinary Level
            </button>
            <button 
              className={`${styles.optionBtn} ${level === "Both" ? styles.selected : ""}`}
              onClick={() => handleLevelSelect("Both")}
            >
              Not Sure Yet
            </button>
          </div>

          <div className={styles.actions} style={{ justifyContent: "flex-end" }}>
            <button 
              className={styles.btnNext} 
              disabled={!level}
              onClick={handleNext}
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className={styles.stepContainer}>
          <div className={styles.header}>
            <div className={styles.icon}>📚</div>
            <h1 className={styles.title}>Your Texts</h1>
            <p className={styles.subtitle}>Select the specific texts you are studying.</p>
          </div>

          <div className={styles.textsGrid}>
            {COMMON_TEXTS.map(text => (
              <div 
                key={text}
                className={`${styles.textOption} ${texts.includes(text) ? styles.selected : ""}`}
                onClick={() => toggleText(text)}
              >
                <div className={styles.checkbox}>
                  <span className={styles.checkIcon}>✓</span>
                </div>
                <span>{text}</span>
              </div>
            ))}
          </div>
          
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.875rem", textAlign: "center" }}>
            You can skip this if you're not sure, or change it later in Preferences.
          </p>

          <div className={styles.actions}>
            <button className={styles.btnBack} onClick={() => setStep(1)}>
              ← Back
            </button>
            <button className={styles.btnNext} onClick={handleFinish}>
              Finish & Start Studying
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <main className={styles.onboardingWrapper}>
      <div className={styles.onboardingBg} />
      <Suspense fallback={<div className={styles.onboardingCard}><p style={{textAlign:"center"}}>Loading...</p></div>}>
        <OnboardingForm />
      </Suspense>
    </main>
  );
}
