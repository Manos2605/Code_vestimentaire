import { ArrowRight } from "lucide-react";
import Kbd from "./Kbd";
import Silhouette from "./Silhouette";
import { STATUS_STYLE } from "../constants";

// Exemple de résultat autour de la silhouette ; "top" suit la hauteur de chaque zone du dessin.
const EXEMPLE = [
  { label: "Tête", statut: "CONFORME", top: "8%", side: "left-[calc(50%+2.75rem)]" },
  { label: "Haut", statut: "CONFORME", top: "33%", side: "right-[calc(50%+2.75rem)]" },
  { label: "Bas", statut: "CONFORME", top: "66%", side: "left-[calc(50%+2.75rem)]" },
  { label: "Chaussures", statut: "A_VERIFIER", top: "93%", side: "right-[calc(50%+2.75rem)]" },
];

// Accueil : présente l'application avant l'écran 1 (la caméra ne démarre qu'ensuite).
export default function HomeScreen({ onStart, onOpenRules }) {
  return (
    <main className="flex min-h-dvh flex-col bg-navy text-white">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:grid lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:px-10 lg:py-8">
        <p className="flex items-center gap-3 font-bold lg:col-span-2">
          <span className="rounded border border-gold px-1.5 py-0.5 text-sm text-gold">ENSPY</span>
          Contrôle Tenue
        </p>

        <div className="relative min-h-44 flex-1 lg:order-last lg:h-[min(34rem,72vh)] lg:flex-none lg:self-center" aria-hidden="true">
          <Silhouette className="absolute inset-0 mx-auto h-full w-auto max-w-full text-white/70" />
          {EXEMPLE.map(({ label, statut, top, side }, i) => {
            const { Icon, icon } = STATUS_STYLE[statut];
            return (
              <div key={label} className={`absolute -translate-y-1/2 ${side}`} style={{ top }}>
                <span
                  className="rise flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-navy shadow-lg lg:px-4 lg:py-2 lg:text-base"
                  style={{ animationDelay: `${300 + i * 180}ms` }}
                >
                  <Icon className={`size-5 shrink-0 ${icon}`} />
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="lg:self-center">
          <h1 className="text-3xl font-extrabold leading-tight text-balance sm:text-4xl lg:text-5xl">
            Votre tenue <span className="whitespace-nowrap">est-elle</span> conforme&nbsp;?
          </h1>
          <p className="mt-3 max-w-lg text-base text-white/85 lg:mt-5 lg:text-lg">
            Une photo de la tête aux pieds suffit : l’application la compare au code vestimentaire de l’ENSPY.
          </p>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:gap-3 lg:mt-8">
            <button
              onClick={onStart}
              data-primary
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-gold px-7 text-lg font-bold text-navy-dark transition hover:brightness-110 focus-visible:outline-white active:scale-[0.98]"
            >
              Vérifier une tenue
              <ArrowRight className="size-5" aria-hidden="true" />
              <Kbd>Entrée</Kbd>
            </button>
            <button
              onClick={onOpenRules}
              className="min-h-12 rounded-xl px-5 text-base font-semibold text-white underline decoration-gold decoration-2 underline-offset-4 transition hover:bg-white/10 focus-visible:outline-white"
            >
              Lire le règlement
            </button>
          </div>

          <p className="mt-3 text-sm text-white/75 lg:mt-6">
            Pour l’analyse, la photo est envoyée au service Gemini de Google.
          </p>
        </div>
      </div>
    </main>
  );
}
