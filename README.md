# Contrôle Tenue ENSPY

Application web qui vérifie, à partir d'une simple photo, si une tenue respecte le code vestimentaire de l'École Nationale Supérieure Polytechnique de Yaoundé (Note de service N° 26/00469).

Elle s'adresse aux agents de sécurité au portail et aux étudiants qui veulent vérifier leur tenue avant de partir en cours. Elle a été réalisée dans le cadre du cours d'Interface Homme Machine, en 4e année AIA.

## Comment ça marche

1. L'utilisateur prend une photo de la tête aux pieds ou en importe une.
2. Il vérifie que la photo est nette, puis lance l'analyse.
3. L'API envoie la photo à Gemini, qui examine quatre zones : tête, haut, bas et chaussures.
4. L'application affiche le verdict global et le détail de chaque zone.

| Verdict | Signification |
|:--|:--|
| 🟢 Conforme | Les quatre zones respectent le règlement |
| 🟠 À vérifier | Une zone est floue, cachée ou incertaine |
| 🔴 Non conforme | Au moins une zone ne respecte pas le règlement |

## Technologies

Le dossier `enspy-dresscode` contient l'interface, faite avec React, Vite et Tailwind CSS. Le dossier `api` contient le serveur, fait avec FastAPI et Gemini. Le dossier `docs` regroupe les rapports et les maquettes.

## Application en ligne

- Interface : <https://code-vestimentaire.vercel.app/>
- API : <https://code-vestimentaire-41vy-one.vercel.app/> (documentation sur [`/docs`](https://code-vestimentaire-41vy-one.vercel.app/docs))

## Lancer le projet

Il faut Python 3.10 ou plus, Node.js et une clé API Gemini, à créer sur [Google AI Studio](https://aistudio.google.com/apikey).

**1. L'API.** Dans le dossier `api`, créer un fichier `.env` contenant `GEMINI_API_KEY=votre_cle`, puis :

```bash
cd api
pip install -r requirements.txt
python -m uvicorn main:app --port 8000
```

**2. L'interface.** Dans un second terminal :

```bash
cd enspy-dresscode
npm install
npm run dev
```

L'application s'ouvre sur `http://localhost:5173`. La documentation de l'API et l'historique des analyses sont sur `http://localhost:8000/docs`.

## Confidentialité

La photo est envoyée à Gemini, un service de Google, pour être analysée. L'application ne la conserve pas : seul le résultat est gardé dans l'historique.
