"use client";
import { createContext, useContext } from "react";
import { fjaloriPer, type Gjuha } from "./index";

const Konteksti = createContext<Gjuha>("sq");

export function GjuhaProvider({ gjuha, children }: { gjuha: Gjuha; children: React.ReactNode }) {
  return <Konteksti.Provider value={gjuha}>{children}</Konteksti.Provider>;
}

export function useGjuha(): Gjuha {
  return useContext(Konteksti);
}

export function useT() {
  return fjaloriPer(useContext(Konteksti));
}
