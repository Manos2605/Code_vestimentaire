import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import RulesList from "./RulesList";

// Écran 5 : rappel du règlement. Sur téléphone, feuille qui monte du bas ;
// sur PC, fenêtre centrée depuis l'accueil, puis panneau latéral permanent (voir App.jsx).
// <dialog> garde le focus clavier dans la fenêtre et le rend au bouton d'origine à la fermeture.
export default function RulesModal({ onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="rules-title"
      onCancel={(e) => {
        e.preventDefault(); // Échap : on ferme nous-mêmes, avec l'animation
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none items-end justify-center bg-black/55 [view-transition-name:rules-overlay] open:flex sm:items-center sm:p-4"
    >
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col rounded-t-2xl bg-mist text-slate-900 shadow-2xl [view-transition-name:rules-sheet] sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 id="rules-title" className="text-base font-bold text-navy">
            Note N° 26/00469 ENSPY
          </h2>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="grid size-11 place-items-center rounded-full text-slate-600 transition hover:bg-slate-200"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-4 py-3">
          <RulesList />
        </div>

        <div className="border-t border-slate-200 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <button onClick={onClose} className="btn-primary w-full">
            Fermer
          </button>
        </div>
      </div>
    </dialog>
  );
}
