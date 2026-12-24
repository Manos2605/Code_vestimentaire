import { RULES, STATUS_STYLE, ZONES_CONFIG } from "../constants";
import Kbd from "./Kbd";

export default function VerdictScreen({ result, imagePreview, onReset }) {
  const global = STATUS_STYLE[result.verdict_global] || STATUS_STYLE.A_VERIFIER;
  const GlobalIcon = global.Icon;

  return (
    <section className="flex flex-1 flex-col">
      <div className="grid flex-1 grid-cols-[5.5rem_minmax(0,1fr)] content-start gap-3 p-3 sm:p-4 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-x-6 lg:p-6">
        {/* La photo reste visible à côté du verdict : rien à mémoriser. */}
        <div className="relative min-h-28 lg:row-span-2 lg:min-h-0">
          <img
            src={imagePreview}
            alt="Photo analysée"
            className="absolute inset-0 size-full rounded-xl object-cover [view-transition-name:photo] lg:static lg:h-auto lg:max-h-[60vh] lg:object-contain"
          />
        </div>

        <div role="status" className={`flex items-center gap-3 rounded-xl p-4 ${global.banner}`}>
          <GlobalIcon className="size-9 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-xl font-extrabold leading-tight">{global.label}</p>
            {result.message_resume && <p className="mt-0.5 text-base">{result.message_resume}</p>}
          </div>
        </div>

        <ul className="col-span-2 flex flex-col gap-2 lg:col-span-1 lg:gap-3 lg:col-start-2">
          {ZONES_CONFIG.map(({ key, label }, i) => {
            const zone = result.zones?.[key];
            if (!zone) return null;
            const zs = STATUS_STYLE[zone.statut] || STATUS_STYLE.A_VERIFIER;
            const ZIcon = zs.Icon;
            return (
              <li
                key={key}
                className={`rise flex items-start gap-3 rounded-xl border-2 px-3 py-1.5 lg:py-3 ${zs.card}`}
                style={{ animationDelay: `${150 + i * 90}ms` }}
              >
                <ZIcon className={`mt-0.5 size-6 shrink-0 ${zs.icon}`} aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-bold text-slate-900">
                    {label}
                    <span className={`ml-2 text-sm font-semibold ${zs.icon}`}>{zs.short}</span>
                  </p>
                  <p className="text-base text-slate-800">{zone.motif}</p>
                  {/* Une zone refusée indique aussi comment la corriger. */}
                  {zone.statut === "NON_CONFORME" && (
                    <p className="mt-1 text-base text-slate-800">
                      <span className="font-semibold">Autorisé : </span>
                      {RULES.find((r) => r.key === key)?.ok}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* L'action reste sous le pouce, même si la liste défile. */}
      <div className="sticky bottom-0 border-t border-slate-200 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:rounded-b-2xl">
        <button onClick={onReset} className="btn-primary mx-auto flex w-full max-w-xl" data-primary>
          Nouvelle vérification
          <Kbd>Entrée</Kbd>
        </button>
      </div>
    </section>
  );
}
