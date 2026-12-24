import { useRef, useState } from "react";
import { Camera, CircleAlert, ImagePlus, SwitchCamera } from "lucide-react";
import Silhouette from "./Silhouette";
import { useCamera } from "../hooks/UseCamera";
import { prepareImage } from "../utils/image";

const MESSAGES = {
  starting: "Démarrage de la caméra…",
  denied: "Accès à la caméra refusé. Autorisez-le dans le navigateur ou importez une photo.",
  unavailable: "Caméra en direct indisponible. Utilisez le bouton photo ou importez une image.",
};

// onFile renvoie false si l'image est inutilisable : on reste alors sur cet écran.
export default function CaptureScreen({ errorMsg, onFile }) {
  const [facing, setFacing] = useState("environment");
  const [busy, setBusy] = useState(false);
  const { videoRef, status, aspect, canSwitch, capture } = useCamera(facing);
  const galleryRef = useRef(null);
  const nativeRef = useRef(null);
  const live = status === "ready";
  const showVideo = live && aspect !== null;
  const message = busy ? "Préparation de la photo…" : errorMsg || MESSAGES[status];

  const handleInput = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    if (!(await onFile(await prepareImage(file)))) setBusy(false);
  };

  const handleShutter = async () => {
    if (!live) return nativeRef.current?.click(); // pas de flux : capture native du téléphone
    setBusy(true);
    const file = await capture();
    if (!(await onFile(file))) setBusy(false);
  };

  return (
    <section className="flex flex-1 flex-col gap-3 pb-3 lg:p-6">
      {/* Téléphone : la caméra remplit toute la largeur et toute la hauteur disponibles.
          PC : le cadre prend le ratio réel de la caméra, à la plus grande taille qui tient dans la zone. */}
      <div className="relative min-h-[24rem] flex-1 lg:max-h-[68vh]">
        {/* Calque mesuré (cqw/cqh) : en absolu, sa hauteur est toujours définie. */}
        <div className="absolute inset-0 [container-type:size]">
          <div
            className={`absolute inset-0 m-auto size-full overflow-hidden [view-transition-name:photo] lg:rounded-2xl ${
              showVideo
                ? "lg:aspect-(--cam-ratio) lg:h-auto lg:w-(--cam-width)"
                : "border-2 border-dashed border-steel bg-mist"
            }`}
            style={showVideo ? { "--cam-ratio": aspect, "--cam-width": `min(100cqw, ${100 * aspect}cqh)` } : undefined}
          >
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              aria-label="Aperçu de la caméra"
              className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${showVideo ? "" : "opacity-0"} ${
                facing === "user" ? "-scale-x-100" : ""
              }`}
            />

            <Silhouette
              className={`absolute top-16 left-1/2 h-[calc(100%-5rem)] w-auto -translate-x-1/2 ${
                showVideo ? "text-white/90 drop-shadow-[0_0_3px_rgba(0,0,0,0.7)]" : "text-steel/80"
              }`}
            />

            <p className="absolute inset-x-3 top-3 mx-auto w-fit max-w-[calc(100%-1.5rem)] rounded-lg bg-white px-3 py-2 text-center text-base font-semibold text-navy shadow">
              Cadrez de la tête aux pieds
            </p>

            {message && (
              <p
                role={errorMsg ? "alert" : "status"}
                className="absolute inset-x-3 bottom-3 mx-auto flex w-fit max-w-[calc(100%-1.5rem)] items-start gap-2 rounded-lg bg-white px-3 py-2 text-base font-medium text-slate-900 shadow"
              >
                {(errorMsg || status === "denied" || status === "unavailable") && !busy && (
                  <CircleAlert className="mt-0.5 size-5 shrink-0 text-red-700" aria-hidden="true" />
                )}
                {message}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-md grid-cols-3 items-center justify-items-center pb-[env(safe-area-inset-bottom)]">
        <input ref={galleryRef} type="file" accept="image/*" onChange={handleInput} className="hidden" />
        <input
          ref={nativeRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleInput}
          className="hidden"
        />

        <button
          onClick={() => galleryRef.current?.click()}
          disabled={busy}
          className="flex min-h-14 min-w-20 flex-col items-center justify-center gap-1 rounded-xl bg-mist px-3 text-sm font-semibold text-navy transition hover:bg-slate-200 disabled:opacity-50"
        >
          <ImagePlus className="size-6" aria-hidden="true" />
          Galerie
        </button>

        <button
          onClick={handleShutter}
          disabled={busy || status === "starting"}
          data-primary
          aria-label="Prendre la photo"
          title="Prendre la photo (Entrée)"
          className="grid size-20 place-items-center rounded-full border-4 border-gold bg-navy text-white shadow-lg transition hover:bg-navy-dark active:scale-95 disabled:opacity-60"
        >
          <Camera className="size-8" aria-hidden="true" />
        </button>

        <button
          onClick={() => setFacing((f) => (f === "environment" ? "user" : "environment"))}
          disabled={busy || !canSwitch}
          className="flex min-h-14 min-w-20 flex-col items-center justify-center gap-1 rounded-xl bg-mist px-3 text-sm font-semibold text-navy transition hover:bg-slate-200 disabled:opacity-40"
        >
          <SwitchCamera className="size-6" aria-hidden="true" />
          Caméra
        </button>
      </div>
    </section>
  );
}