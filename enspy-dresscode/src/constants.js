import { CircleCheck, TriangleAlert, CircleX } from "lucide-react";

// En production (npm run build), on appelle l'API déployée sur Vercel.
// En développement, l'API est supposée tourner sur la même machine que le front.
// Sur téléphone (http://IP-du-PC:5173), "localhost" désignerait le téléphone,
// donc on reprend le nom d'hôte de la page. Surchargeable avec VITE_API_URL.
export const API_URL =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.PROD
    ? "https://code-vestimentaire-41vy-one.vercel.app/analyser-image"
    : `http://${window.location.hostname}:8000/analyser-image`);

// Couleurs de statut : verdict global en aplat (lisible au soleil),
// cartes de zone en teinte claire avec bordure marquée.
export const STATUS_STYLE = {
  CONFORME: {
    label: "CONFORME",
    short: "Conforme",
    Icon: CircleCheck,
    banner: "bg-green-700 text-white",
    card: "bg-green-50 border-green-700",
    icon: "text-green-700",
  },
  A_VERIFIER: {
    label: "À VÉRIFIER",
    short: "À vérifier",
    Icon: TriangleAlert,
    banner: "bg-orange-700 text-white",
    card: "bg-orange-50 border-orange-600",
    icon: "text-orange-700",
  },
  NON_CONFORME: {
    label: "NON CONFORME",
    short: "Non conforme",
    Icon: CircleX,
    banner: "bg-red-700 text-white",
    card: "bg-red-50 border-red-700",
    icon: "text-red-700",
  },
};

export const ZONES_CONFIG = [
  { key: "tete", label: "Tête & apparence" },
  { key: "haut", label: "Haut" },
  { key: "bas", label: "Bas" },
  { key: "chaussures", label: "Chaussures" },
];

// Note de service N° 26/00469 (jogging long autorisé d'office).
export const RULES = [
  {
    key: "haut",
    title: "Haut",
    ok: "Chemise, tenue de ville, veste, robe, tailleur, tenue traditionnelle, haut de jogging de l’école.",
    non: "Polo, décolleté, hauts excessivement moulants.",
  },
  {
    key: "bas",
    title: "Bas",
    ok: "Pantalon classique, jogging long, jupe ou robe sous le genou, tenue traditionnelle.",
    non: "Short, culotte, jean, pantalon slim, jupe ou robe au-dessus du genou.",
  },
  {
    key: "chaussures",
    title: "Chaussures",
    ok: "Chaussures fermées, baskets propres.",
    non: "Sandales, chaussures ouvertes, pieds nus.",
  },
  {
    key: "tete",
    title: "Tête",
    ok: "Cheveux courts et propres, barbe rasée, tresses ou coiffures sobres.",
    non: "Couleurs non naturelles, rastas très longs, coiffures extravagantes, piercings ou tatouages apparents.",
  },
];

export const STEPS = [
  { screen: 1, label: "Photo" },
  { screen: 2, label: "Aperçu" },
  { screen: 3, label: "Analyse" },
  { screen: 4, label: "Résultat" },
];