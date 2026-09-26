import React, { createContext, useContext, useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { Pet } from './types';
import { listPets } from './queries';
import { useAuth } from './auth';

interface PetState {
  pets: Pet[];
  activePet: Pet | null;
  loading: boolean;
  setActivePet: (id: string) => void;
  refresh: () => Promise<void>;
}

const Ctx = createContext<PetState | undefined>(undefined);

export const petsQueryKey = ['pets'] as const;

export function PetProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);

  const { data: pets = [], isLoading } = useQuery({
    queryKey: petsQueryKey,
    queryFn: listPets,
    enabled: !!session,
  });

  // Keep the active pet selection sticky across refetches: prefer the
  // current selection if it still exists, otherwise fall back to the first.
  useEffect(() => {
    if (!session) {
      setActiveId(null);
      return;
    }
    setActiveId((cur) => (cur && pets.some((p) => p.id === cur) ? cur : (pets[0]?.id ?? null)));
  }, [session, pets]);

  const value: PetState = {
    pets,
    activePet: pets.find((p) => p.id === activeId) ?? null,
    loading: !session ? false : isLoading,
    setActivePet: setActiveId,
    refresh: async () => {
      await queryClient.invalidateQueries({ queryKey: petsQueryKey });
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePets() {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePets must be used inside <PetProvider>');
  return v;
}
