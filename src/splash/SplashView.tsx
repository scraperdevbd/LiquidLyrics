import { useEffect, useState } from "react";
import { LogoMark } from "../components/Brand";

const STEPS = ["Starting engine", "Connecting media", "Preparing overlay"];

export function SplashView() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((value) => (value + 1) % (STEPS.length + 1));
    }, 900);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="app-bg relative flex h-screen w-screen flex-col items-center justify-center overflow-hidden">
      <div className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-[62%] rounded-full bg-[radial-gradient(circle,rgba(142,156,255,0.16),transparent_62%)] blur-2xl" />
      <div className="absolute -left-16 bottom-0 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(99,226,208,0.12),transparent_65%)]" />

      <div className="relative flex flex-col items-center">
        <div className="fade-in relative flex h-[74px] w-[74px] items-center justify-center">
          <span className="absolute inset-0 rounded-[24px] border border-white/[0.09]" />
          <span className="absolute inset-[7px] rounded-[19px] border border-white/[0.05]" />
          <LogoMark size={44} />
        </div>

        <div className="mt-5 text-center">
          <div className="text-[20px] font-[680] tracking-[0.28em] text-[#f0f2ff]">LIQUIDLYRICS</div>
          <div className="serif-accent mt-1.5 text-[13px] text-[#8b91a6]">Your music, in every word.</div>
        </div>

        <div className="mt-7 h-[3px] w-[186px] overflow-hidden rounded-full bg-white/[0.07]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#8e9cff] via-[#aab4ff] to-[#63e2d0] transition-[width] duration-700 ease-out"
            style={{ width: `${Math.min(100, 18 + step * 28)}%` }}
          />
        </div>

        <div className="mt-3 h-4 text-[9.5px] uppercase tracking-[0.22em] text-[#5f6579]">
          {step < STEPS.length ? STEPS[step] : "Almost there"}
        </div>
      </div>

      <div className="absolute bottom-5 flex w-full items-center justify-between px-7 text-[9px] text-[#4b5164]">
        <span>v2.0.0</span>
        <span className="tracking-[0.18em] uppercase">ScraperDev BD</span>
      </div>
    </div>
  );
}
