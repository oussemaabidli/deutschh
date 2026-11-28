import React from 'react';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/StatePrimitives';

export const PhasePlaceholderPage: React.FC<{
  title: string;
  description: string;
  phaseLabel: string;
}> = ({ title, description, phaseLabel }) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{phaseLabel}</p>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{title}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{description}</p>
      </div>

      <EmptyState
        title="Module planifié dans la feuille de route d’implémentation"
        description="L’architecture, la persistance IndexedDB (Dexie), le routeur React Router et le store Zustand sont en place. Ce module sera activé dans la phase dédiée."
        actionLabel="Retour au tableau de bord"
        onAction={() => navigate('/')}
      />
    </div>
  );
};
