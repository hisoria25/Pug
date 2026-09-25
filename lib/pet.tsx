import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Pet } from './database.types';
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

export function PetProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!session) {
      setPets([]);
      setActiveId(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const rows = await listPets();
      setPets(rows);
      setActiveId((cur) => cur && rows.some((p) => p.id === cur) ? cur : rows[0]?.id ?? null);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value: PetState = {
    pets,
    activePet: pets.find((p) => p.id === activeId) ?? null,
    loading,
    setActivePet: setActiveId,
    refresh,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePets() {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePets must be used inside <PetProvider>');
  return v;
}
