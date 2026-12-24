# API Contrôle Vestimentaire ENSPY (Backend)

API REST développée avec **FastAPI** permettant d'analyser une photo en pied d'un étudiant afin de vérifier sa conformité avec le code vestimentaire de l'École Nationale Supérieure Polytechnique de Yaoundé (**Note de service N° 26/00469**).

L'analyse multimodale est effectuée via l'API **Gemini Flash-Lite** (`google-genai`), qui renvoie un verdict structuré en **JSON** par zone corporelle (`tete`, `haut`, `bas`, `chaussures`).

```code
uvicorn main:app --reload --port 8000
```

> **Hypothèse métier :** Le port du **jogging long de sport** est directement autorisé (`CONFORME`) sans vérification horaire. Les shorts, culottes, jeans et pantalons slim restent interdits.

---

## Prérequis

- **Python 3.10+**
- Une clé API **Gemini** (disponible gratuitement sur [Google AI Studio](https://aistudio.google.com/apikey))

---

## Structure du projet

```text
enspy-dresscode-api/
├── main.py          # Application FastAPI, prompt système et endpoint d'analyse
├── .env             # Variables d'environnement (clé API, à ne pas versionner)
├── .gitignore       # Ignore venv/, __pycache__/ et .env
├── README.md
└── requirements.txt 