import { useState, useRef, useEffect, useEffectEvent } from "react";
import { API_URL } from "./constants";
import Header from "./components/Header";
import HomeScreen from "./components/HomeScreen";
import CaptureScreen from "./components/CaptureScreen";
import PreviewScreen from "./components/PreviewScreen";
import LoadingScreen from "./components/LoadingScreen";
import VerdictScreen from "./components/VerdictScreen";
import RulesModal from "./components/RulesModal";
import RulesList from "./components/RulesList";
import { transition } from "./utils/transition";

const TIMEOUT_MS = 60000;

// Chaque message dit ce qui s'est passé et quoi faire ensuite.
const ERREURS = {
  image: "Cette image ne peut pas être lue. Choisissez une photo JPG, PNG ou WEBP.",
  reseau: "Serveur injoignable. Vérifiez votre connexion, puis réessayez : la photo est conservée.",
  delai: "L’analyse a pris trop de temps. Réessayez : la photo est conservée.",
  serveur: "L’analyse n’a pas abouti. Réessayez dans un instant : la photo est conservée.",
};

export default function App() {
  const [screen, setScreen] = useState(0); // 0 Accueil, 1 Capture, 2 Aperçu, 3 Analyse, 4 Verdict
  const [showRules, setShowRules] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [loadingStep, setLoadingStep] = useState("");

  const abortControllerRef = useRef(null);
  const previewUrlRef = useRef(null);

  // Revient en haut de page à chaque changement d'écran (utile sur téléphone).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  useEffect(() => () => previewUrlRef.current && URL.revokeObjectURL(previewUrlRef.current), []);

  const goTo = (next, direction = "forward", update) =>
    transition(() => {
      update?.();
      setScreen(next);
    }, direction);

  const goToCapture = (direction) => goTo(1, direction, () => setErrorMsg(""));

  // Renvoie false si l'image est inutilisable (l'écran de capture affiche alors l'erreur).
  const handleFile = async (file) => {
    const url = file && URL.createObjectURL(file);
    try {
      if (!url) throw new Error("image illisible");
      // Image décodée avant l'animation, sinon l'aperçu apparaîtrait vide.
      const img = new Image();
      img.src = url;
      await img.decode();
    } catch {
      if (url) URL.revokeObjectURL(url);
      setErrorMsg(ERREURS.image);
      return false;
    }
    const previous = previewUrlRef.current;
    previewUrlRef.current = url;
    goTo(2, "forward", () => {
      setImageFile(file);
      setImagePreview(url);
      setErrorMsg("");
    });
    if (previous) URL.revokeObjectURL(previous);
    return true;
  };

  const handleAnalyze = async () => {
    if (!imageFile || abortControllerRef.current) return; // déjà en cours (double clic)
    const controller = new AbortController();
    abortControllerRef.current = controller;
    let expired = false;

    goTo(3, "forward", () => {
      setErrorMsg("");
      setLoadingStep("Envoi de l’image…");
    });
    const timers = [
      setTimeout(() => setLoadingStep("Analyse des vêtements…"), 1500),
      setTimeout(() => setLoadingStep("Vérification des règles ENSPY…"), 3500),
      setTimeout(() => {
        expired = true;
        controller.abort();
      }, TIMEOUT_MS),
    ];
    const backToPreview = (message) => goTo(2, "back", () => setErrorMsg(message));

    try {
      const formData = new FormData();
      formData.append("file", imageFile);
      const response = await fetch(API_URL, { method: "POST", body: formData, signal: controller.signal });

      if (!response.ok) {
        // 400 : l'API explique elle-même le problème (format, taille).
        const detail = response.status === 400 && (await response.json().catch(() => null))?.detail;
        backToPreview(typeof detail === "string" ? `${detail} Prenez ou choisissez une autre photo.` : ERREURS.serveur);
        return;
      }
      const data = await response.json();
      goTo(4, "forward", () => setResult(data));
    } catch (err) {
      if (expired) backToPreview(ERREURS.delai);
      else if (err.name === "AbortError") backToPreview("");
      else backToPreview(err instanceof TypeError ? ERREURS.reseau : ERREURS.serveur);
    } finally {
      timers.forEach(clearTimeout);
      abortControllerRef.current = null;
    }
  };

  // Retour en arrière : même effet pour la flèche, Échap et le bouton Retour du téléphone.
  // Une entrée d'historique « garde » évite que ce dernier ne quitte l'application.
  const canGoBack = screen !== 0 || showRules;
  const goBack = () => window.history.back();
  const handlePop = useEffectEvent(() => {
    if (!canGoBack) return;
    if (showRules) transition(() => setShowRules(false), "sheet");
    else if (screen === 1) goTo(0, "back", () => setErrorMsg(""));
    else if (screen === 2) goToCapture("back");
    else if (screen === 3) abortControllerRef.current?.abort();
    else if (screen === 4) goTo(2, "back");
    const backOnHome = showRules ? screen === 0 : screen === 1;
    if (!backOnHome) window.history.pushState({ garde: true }, "");
  });
  const handleKey = useEffectEvent((e) => {
    if (showRules || e.repeat || e.defaultPrevented) return;
    if (e.key === "Escape" && canGoBack) goBack();
    // Entrée lance l'action principale, sauf si un bouton a déjà le focus.
    if (e.key === "Enter" && !e.target.closest?.("button, a, input")) {
      document.querySelector("[data-primary]:not(:disabled)")?.click();
    }
  });
  useEffect(() => {
    if (canGoBack && !window.history.state?.garde) window.history.pushState({ garde: true }, "");
  }, [canGoBack]);
  useEffect(() => {
    const onPop = () => handlePop();
    const onKey = (e) => handleKey(e);
    window.addEventListener("popstate", onPop);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const openRules = () => transition(() => setShowRules(true), "sheet");
  const rules = showRules && <RulesModal onClose={goBack} />;

  if (screen === 0) {
    return (
      <>
        <HomeScreen onStart={() => goTo(1)} onOpenRules={openRules} />
        {rules}
      </>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Header screen={screen} onBack={goBack} onOpenRules={openRules} />

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start lg:gap-6 lg:p-6">
        <main className="flex min-h-0 flex-1 flex-col bg-white [view-transition-name:screen] lg:min-h-[calc(100dvh-8.5rem)] lg:rounded-2xl lg:border lg:border-slate-200 lg:shadow-sm">
          {screen === 1 && <CaptureScreen errorMsg={errorMsg} onFile={handleFile} />}
          {screen === 2 && (
            <PreviewScreen
              imagePreview={imagePreview}
              errorMsg={errorMsg}
              onRetake={goBack}
              onAnalyze={handleAnalyze}
            />
          )}
          {screen === 3 && (
            <LoadingScreen imagePreview={imagePreview} loadingStep={loadingStep} onCancel={goBack} />
          )}
          {screen === 4 && result && (
            <VerdictScreen
              result={result}
              imagePreview={imagePreview}
              onReset={() => goToCapture("forward")}
            />
          )}
        </main>

        <aside className="sticky top-24 hidden lg:block" aria-label="Règlement">
          <h2 className="mb-3 text-base font-bold text-navy">Note N° 26/00469 ENSPY</h2>
          <RulesList />
        </aside>
      </div>

      {rules}
    </div>
  );
}