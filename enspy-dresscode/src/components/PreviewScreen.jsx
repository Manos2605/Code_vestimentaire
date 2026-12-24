import { CircleAlert, RotateCcw } from "lucide-react";
import Kbd from "./Kbd";

export default function PreviewScreen({ imagePreview, errorMsg, onRetake, onAnalyze }) {
  return (
    <section className="flex flex-1 flex-col gap-3 p-3 sm:p-4 lg:p-6">
      <div className="relative min-h-[20rem] flex-1 lg:max-h-[62vh]">
        <img
          src={imagePreview}
          alt="Aperçu de la photo à analyser"
          className="absolute inset-0 m-auto max-h-full max-w-full rounded-2xl [view-transition-name:photo]"
        />
      </div>

      {/* Un seul message à la fois : l'erreur remplace le conseil. */}
      {errorMsg ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-lg border-2 border-red-700 bg-red-50 px-3 py-2.5 text-base font-medium text-red-900"
        >
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {errorMsg}
        </p>
      ) : (
        <p className="rounded-lg border border-gold bg-amber-50 px-3 py-2.5 text-center text-base font-medium text-amber-950">
          La photo est-elle nette, avec les chaussures visibles ?
        </p>
      )}

      <div className="mx-auto grid w-full max-w-xl grid-cols-[auto_1fr] gap-3 pb-[env(safe-area-inset-bottom)]">
        <button onClick={onRetake} className="btn-secondary">
          <RotateCcw className="size-5" aria-hidden="true" />
          Reprendre
        </button>
        <button onClick={onAnalyze} className="btn-primary" data-primary>
          {errorMsg ? "Réessayer" : "Analyser la tenue"}
          <Kbd>Entrée</Kbd>
        </button>
      </div>
    </section>
  );
}
