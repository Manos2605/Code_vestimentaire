import { useEffect, useRef } from "react";
import { ArrowLeft, Check, CircleHelp } from "lucide-react";
import { STEPS } from "../constants";

const TITLES = {
  1: "Prendre la photo",
  2: "Vérifier la photo",
  3: "Analyse en cours",
  4: "Résultat d’analyse",
};

export default function Header({ screen, onBack, onOpenRules }) {
  const titleRef = useRef(null);

  // Le titre reçoit le focus à chaque écran : un lecteur d'écran l'annonce.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [screen]);

  return (
    <header className="sticky top-0 z-30 bg-navy pt-[env(safe-area-inset-top)] text-white shadow-sm [view-transition-name:header]">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-3 lg:gap-3 lg:px-6">
        <button
          onClick={onBack}
          className="grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-white/10 focus-visible:outline-white"
          aria-label="Retour"
          title="Retour (Échap)"
        >
          <ArrowLeft className="size-6" aria-hidden="true" />
        </button>
        <span className="hidden shrink-0 rounded border border-gold px-1.5 py-0.5 text-sm font-bold text-gold sm:block">
          ENSPY
        </span>
        <h1 ref={titleRef} tabIndex={-1} className="min-w-0 flex-1 truncate text-lg font-bold outline-none">
          {TITLES[screen]}
        </h1>

        <ol className="hidden items-center gap-5 text-sm md:flex" aria-label="Étapes">
          {STEPS.map(({ screen: s, label }) => (
            <li
              key={s}
              aria-current={s === screen ? "step" : undefined}
              className={`flex items-center gap-1 border-b-2 pb-0.5 transition-colors duration-300 ${
                s === screen ? "border-gold font-semibold text-white" : "border-transparent text-white/75"
              }`}
            >
              {s < screen ? <Check className="size-4 text-gold" aria-label="Fait" /> : `${s}.`} {label}
            </li>
          ))}
        </ol>

        {/* Sur PC, le règlement est affiché en permanence à droite. */}
        <button
          onClick={onOpenRules}
          className="grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-white/10 focus-visible:outline-white lg:hidden"
          aria-label="Lire le règlement"
        >
          <CircleHelp className="size-6" aria-hidden="true" />
        </button>
      </div>

      {/* Téléphone : les mêmes étapes, en version compacte. */}
      <div className="flex gap-1 px-3 pb-2 md:hidden" role="img" aria-label={`Étape ${screen} sur ${STEPS.length}`}>
        {STEPS.map(({ screen: s }) => (
          <span key={s} className={`h-1 flex-1 rounded-full ${s <= screen ? "bg-gold" : "bg-white/25"}`} />
        ))}
      </div>
    </header>
  );
}
