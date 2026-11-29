import React, { createContext, useContext, useState } from "react";

type OnboardingData = {
  name: string;
  source: string;
};

type OnboardingContextValue = {
  data: OnboardingData;
  setName: (name: string) => void;
  setSource: (source: string) => void;
};

const OnboardingContext = createContext<OnboardingContextValue | undefined>(undefined);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<OnboardingData>({ name: "", source: "" });

  return (
    <OnboardingContext.Provider
      value={{
        data,
        setName: (name) => setData((d) => ({ ...d, name })),
        setSource: (source) => setData((d) => ({ ...d, source })),
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error("useOnboarding must be used within OnboardingProvider");
  return ctx;
}
