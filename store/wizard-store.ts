import { create } from "zustand";

export type WizardLanguage = "FR" | "AR";

type WizardState = {
  step: number;
  language?: WizardLanguage;
  idea: string;
  script?: string;
  audioUrl?: string;
  scenes: { id?: string; text: string; position: number }[];
  images: { id?: string; url: string; position: number }[];
  videos: { id?: string; url: string; position: number }[];
  setStep: (step: number) => void;
  patch: (payload: Partial<Omit<WizardState, "patch" | "setStep">>) => void;
};

export const useWizardStore = create<WizardState>((set) => ({
  step: 1,
  idea: "",
  scenes: [],
  images: [],
  videos: [],
  setStep: (step) => set({ step }),
  patch: (payload) => set((state) => ({ ...state, ...payload }))
}));
