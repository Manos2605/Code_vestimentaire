import { useCallback, useEffect, useRef, useState } from "react";
import { prepareImage } from "../utils/image";

// Caméra en direct (PC et téléphone). Nécessite HTTPS ou localhost ;
// sinon, le statut passe à "unavailable" et l'écran bascule sur la capture native.
export function useCamera(facing) {
  const videoRef = useRef(null);
  const supported = Boolean(navigator.mediaDevices?.getUserMedia);
  // Le résultat est rattaché à la caméra demandée : après un changement de caméra,
  // le statut repasse tout seul à "starting" jusqu'à la réponse du navigateur.
  const [outcome, setOutcome] = useState({ facing: null, status: "starting" });
  const [aspect, setAspect] = useState(null); // largeur / hauteur réelles du flux
  const [canSwitch, setCanSwitch] = useState(false); // une seule caméra : rien à basculer
  const status = !supported ? "unavailable" : outcome.facing === facing ? outcome.status : "starting";
  // status : starting | ready | denied | unavailable

  useEffect(() => {
    if (!supported) return;
    let cancelled = false;
    let stream = null;
    const video = videoRef.current;
    const updateAspect = () => {
      if (video?.videoWidth) setAspect(video.videoWidth / video.videoHeight);
    };
    video?.addEventListener("loadedmetadata", updateAspect);
    video?.addEventListener("resize", updateAspect); // rotation du téléphone

    // Sur téléphone, on demande un flux vertical pour remplir l'écran sans bandes.
    const portrait = window.matchMedia("(pointer: coarse) and (orientation: portrait)").matches;
    const size = portrait
      ? { width: { ideal: 1080 }, height: { ideal: 1920 } }
      : { width: { ideal: 1920 }, height: { ideal: 1080 } };

    navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: { ideal: facing }, ...size },
        audio: false,
      })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        if (video) {
          video.srcObject = s;
          video.play().catch(() => {});
        }
        setOutcome({ facing, status: "ready" });
        navigator.mediaDevices
          .enumerateDevices()
          .then((d) => !cancelled && setCanSwitch(d.filter((x) => x.kind === "videoinput").length > 1))
          .catch(() => {});
      })
      .catch((err) => {
        if (!cancelled) {
          setOutcome({
            facing,
            status: err?.name === "NotAllowedError" ? "denied" : "unavailable",
          });
        }
      });

    return () => {
      cancelled = true;
      video?.removeEventListener("loadedmetadata", updateAspect);
      video?.removeEventListener("resize", updateAspect);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [facing, supported]);

  const capture = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return null;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    if (!blob) return null;
    return prepareImage(new File([blob], "photo.jpg", { type: "image/jpeg" }));
  }, []);

  return { videoRef, status, aspect, canSwitch, capture };
}