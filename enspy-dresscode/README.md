# Contrôle Tenue ENSPY (front)

React + Vite + Tailwind. Une seule interface, deux mises en page :

- **Téléphone (< 1024 px)** : un écran à la fois, le règlement s'ouvre avec le « ? ».
- **PC (≥ 1024 px)** : l'écran actif à gauche, le règlement toujours visible à droite, la photo affichée à côté du verdict.

## Lancer

```bash
npm install
npm run dev -- --host   # --host pour l'ouvrir depuis un téléphone du même Wi-Fi
```

En développement, l'API FastAPI doit tourner sur le port 8000 de la même machine. En production
(`npm run build`), l'interface appelle <https://code-vestimentaire-41vy-one.vercel.app>. Pour une autre adresse :
créer `.env` avec `VITE_API_URL=https://mon-serveur/analyser-image`.

## Caméra

La caméra en direct exige **HTTPS ou localhost**. Sur un téléphone ouvert en `http://IP:5173`,
le bouton photo bascule automatiquement sur l'appareil photo natif du téléphone.