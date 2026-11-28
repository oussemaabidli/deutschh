import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAppStore } from './store/useAppStore';
import { AppShell } from './components/AppShell';
import { ErrorState, LoadingState } from './components/StatePrimitives';
import { DashboardPage } from './pages/DashboardPage';
import { SettingsPage } from './pages/SettingsPage';
import { PhasePlaceholderPage } from './pages/PhasePlaceholderPage';

export default function App() {
  const isHydrated = useAppStore((s) => s.isHydrated);
  const isLoading = useAppStore((s) => s.isLoading);
  const storageError = useAppStore((s) => s.storageError);
  const theme = useAppStore((s) => s.progress.settings.theme);
  const hydrate = useAppStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  if (!isHydrated && isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <LoadingState />
      </div>
    );
  }

  return (
    <BrowserRouter>
      {storageError && (
        <div className="max-w-6xl mx-auto px-4 pt-4">
          <ErrorState message={storageError} onRetry={() => void hydrate()} />
        </div>
      )}
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<DashboardPage />} />
          <Route
            path="/parcours"
            element={
              <PhasePlaceholderPage
                title="Parcours CECRL (A0 → B2)"
                description="Leçons structurées Vague 1 (A0 + A1 Modules 1–3) et feuille de route des vagues suivantes."
                phaseLabel="Phase 2 · Contenu & Lecteur de leçons"
              />
            }
          />
          <Route
            path="/lecon/:lessonId"
            element={
              <PhasePlaceholderPage
                title="Espace Leçon"
                description="Lecteur de leçon en 6 étapes (Introduction, Explication + Derja, Vocabulaire, Résumé, Pratique, Quiz final)."
                phaseLabel="Phase 2 · Lecteur de leçons"
              />
            }
          />
          <Route
            path="/quiz"
            element={
              <PhasePlaceholderPage
                title="Quiz & Évaluations"
                description="6 modes d’évaluation avec correction grammaticale immédiate et variantes acceptées."
                phaseLabel="Phase 3 · Moteur de quiz"
              />
            }
          />
          <Route
            path="/vocabulaire"
            element={
              <PhasePlaceholderPage
                title="Vocabulaire & Répétition Espacée (SRS)"
                description="15 catégories thématiques et révision SM-2 quotidienne."
                phaseLabel="Phase 4 · Vocabulaire & SRS"
              />
            }
          />
          <Route
            path="/ecoute-lecture"
            element={
              <PhasePlaceholderPage
                title="Écoute, Lecture & Rédaction"
                description="Dialogues audio, dictées, textes gradués et grille d’auto-évaluation."
                phaseLabel="Phase 4 · Compétences linguistiques"
              />
            }
          />
          <Route
            path="/revision"
            element={
              <PhasePlaceholderPage
                title="Centre de révision"
                description="Quiz ciblés (60% points faibles, 30% inédits, 10% maîtrisés)."
                phaseLabel="Phase 4 · Révision intelligente"
              />
            }
          />
          <Route
            path="/examens"
            element={
              <PhasePlaceholderPage
                title="Simulateur d’examens blancs"
                description="Entraînement original inspiré du CECRL (Lesen, Hören, Schreiben, Sprechen)."
                phaseLabel="Phase 5 · Simulateur d’examens"
              />
            }
          />
          <Route
            path="/succes"
            element={
              <PhasePlaceholderPage
                title="Succès, Série & XP"
                description="Badges, défis hebdomadaires et calendrier d’étude."
                phaseLabel="Phase 5 · Gamification & Statistiques"
              />
            }
          />
          <Route path="/parametres" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
