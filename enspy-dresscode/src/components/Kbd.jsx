// Rappel d'un raccourci clavier, affiché seulement sur PC avec souris.
export default function Kbd({ children }) {
  return (
    <kbd
      aria-hidden="true"
      className="ml-1 hidden rounded border border-current/50 px-1.5 py-0.5 font-sans text-xs font-semibold opacity-80 lg:pointer-fine:inline"
    >
      {children}
    </kbd>
  );
}
