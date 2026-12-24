import { Check, X } from "lucide-react";
import { RULES } from "../constants";

export default function RulesList() {
  return (
    <ul className="space-y-3">
      {RULES.map(({ key, title, ok, non }) => (
        <li key={key} className="rounded-xl border border-slate-200 bg-white p-3">
          <h3 className="font-bold text-navy">{title}</h3>
          <p className="mt-1.5 flex gap-2 text-base text-slate-800 lg:text-sm">
            <Check className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden="true" />
            <span>
              <span className="sr-only">Autorisé : </span>
              {ok}
            </span>
          </p>
          <p className="mt-1.5 flex gap-2 text-base text-slate-800 lg:text-sm">
            <X className="mt-0.5 size-4 shrink-0 text-red-700" aria-hidden="true" />
            <span>
              <span className="sr-only">Interdit : </span>
              {non}
            </span>
          </p>
        </li>
      ))}
    </ul>
  );
}