import { useEffect, useState } from "react";

const RADIUS = 42;
const CIRC = 2 * Math.PI * RADIUS;

export default function LoadingScreen({ imagePreview, loadingStep, onCancel }) {
  // L'API ne renvoie pas d'avancement : on affiche le temps réellement écoulé, pas un pourcentage
  // inventé. L'anneau se remplit selon la durée habituelle (3 à 10 s) sans jamais se fermer.
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const id = setInterval(() => setElapsed((performance.now() - start) / 1000), 120);
    return () => clearInterval(id);
  }, []);
  const fill = 0.95 * (1 - Math.exp(-elapsed / 3.5));

  return (
    <section className="relative flex flex-1 flex-col items-center justify-center gap-6 overflow-hidden p-6 lg:rounded-2xl">
      {/* Photo assombrie en arrière-plan pour garder le contexte */}
      <div className="absolute inset-0 overflow-hidden [view-transition-name:photo]" aria-hidden="true">
        <img src={imagePreview} alt="" className="size-full object-cover" />
        <div className="absolute inset-0 bg-navy-dark/75" />
      </div>

      <div className="relative flex w-full max-w-sm flex-col items-center gap-6 [view-transition-name:loading-card]">
        <div className="flex w-full flex-col items-center rounded-2xl bg-white p-6 shadow-xl">
          <div className="relative size-28" role="progressbar" aria-label="Analyse en cours">
            <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r={RADIUS} fill="none" stroke="#e2e8f0" strokeWidth="8" />
              <circle
                cx="50"
                cy="50"
                r={RADIUS}
                fill="none"
                stroke="#c8963e"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={CIRC}
                strokeDashoffset={CIRC * (1 - fill)}
                className="transition-[stroke-dashoffset] duration-150 ease-linear"
              />
            </svg>
            <span className="absolute inset-0 grid place-items-center text-2xl font-bold text-navy tabular-nums" aria-hidden="true">
              {Math.floor(elapsed)} s
            </span>
          </div>

          <p className="mt-4 text-center text-lg font-semibold text-navy" role="status">
            {/* key : chaque nouvelle étape apparaît en fondu */}
            <span key={loadingStep} className="rise block">
              {loadingStep}
            </span>
          </p>
          <p className="mt-2 text-center text-base text-slate-700">
            {elapsed < 10
              ? "Cela prend en général 3 à 10 secondes."
              : "C’est plus long que d’habitude. Patientez, ou annulez : la photo est conservée."}
          </p>
        </div>

        <button
          onClick={onCancel}
          className="inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-red-700 bg-white px-8 text-base font-bold text-red-700 transition hover:bg-red-50 active:scale-[0.98]"
        >
          Annuler
        </button>
      </div>
    </section>
  );
}
