import os
import json
import logging
import sqlite3
from contextlib import closing
from datetime import datetime
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise RuntimeError("GEMINI_API_KEY manquante dans le fichier .env")

client = genai.Client(api_key=api_key)

app = FastAPI(title="API Contrôle Vestimentaire ENSPY")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://code-vestimentaire.vercel.app"],
    # Développement : front Vite (ou "vite preview") sur ce PC ou ouvert depuis un téléphone du même Wi-Fi.
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+):(5173|4173)",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SYSTEM_PROMPT = """
Tu es un assistant chargé de vérifier la conformité vestimentaire d'un étudiant de l'ENSPY à partir d'une photo, selon la Note de service N° 26/00469.
Analyse les 4 zones : tete, haut, bas, chaussures.

Règles métier :
- tete : Coiffure sobre et naturelle autorisée (CONFORME). Mèches de couleur non naturelle, rastas excessivement longs, coiffures extravagantes ou piercings/tatouages apparents (NON_CONFORME). Hommes : barbe rasée (CONFORME), barbe non rasée (A_VERIFIER, l'agent décide).
- haut : Chemise (ex. supersan), veste, costume, robe, tenue traditionnelle ou haut de jogging de l'école (CONFORME). Polo, décolleté excessif ou haut trop moulant (NON_CONFORME).
- bas : Pantalon classique, jogging long de sport, jupe/robe sous le genou, tenue traditionnelle (CONFORME). Short, culotte, jean (simple, slim, destroy, déchiré), pantalon slim (même s'il n'est pas en jean) ou jupe/robe au-dessus du genou (NON_CONFORME).
- chaussures : Chaussures fermées ou baskets propres (CONFORME). Sandales, chaussures ouvertes ou pieds nus (NON_CONFORME).

Gestion de l'incertitude :
- Si une zone est floue, cachée ou hors cadre, marque-la obligatoirement "A_VERIFIER" avec un motif court (ex. : "Chaussures hors cadre").

Verdict global :
- "NON_CONFORME" si au moins une zone est NON_CONFORME.
- "A_VERIFIER" si aucune zone n'est NON_CONFORME mais qu'au moins une est A_VERIFIER.
- "CONFORME" si les 4 zones sont CONFORME.

Retourne UNIQUEMENT un objet JSON valide respectant exactement cette structure :
{
  "verdict_global": "CONFORME | A_VERIFIER | NON_CONFORME",
  "message_resume": "Phrase courte de synthèse.",
  "zones": {
    "tete": { "statut": "CONFORME | A_VERIFIER | NON_CONFORME", "motif": "..." },
    "haut": { "statut": "CONFORME | A_VERIFIER | NON_CONFORME", "motif": "..." },
    "bas": { "statut": "CONFORME | A_VERIFIER | NON_CONFORME", "motif": "..." },
    "chaussures": { "statut": "CONFORME | A_VERIFIER | NON_CONFORME", "motif": "..." }
  }
}
"""

ZONES = ("tete", "haut", "bas", "chaussures")
STATUTS = ("CONFORME", "A_VERIFIER", "NON_CONFORME")
MESSAGES = {
    "CONFORME": "Les 4 zones sont conformes.",
    "A_VERIFIER": "Au moins une zone est à vérifier par l'agent.",
    "NON_CONFORME": "Au moins une zone n'est pas conforme.",
}


def normaliser_resultat(brut: dict) -> dict:
    """Garantit les 4 zones et calcule le verdict global sans se fier à celui de Gemini."""
    zones = {}
    for nom in ZONES:
        zone = (brut.get("zones") or {}).get(nom) or {}
        statut = zone.get("statut")
        zones[nom] = {
            "statut": statut if statut in STATUTS else "A_VERIFIER",
            "motif": zone.get("motif") or "Zone non analysée.",
        }

    statuts = [zone["statut"] for zone in zones.values()]
    verdict = next((s for s in ("NON_CONFORME", "A_VERIFIER") if s in statuts), "CONFORME")

    # Le message de Gemini n'est gardé que s'il décrit le même verdict.
    message = brut.get("message_resume") if brut.get("verdict_global") == verdict else None
    return {
        "verdict_global": verdict,
        "message_resume": message or MESSAGES[verdict],
        "zones": zones,
    }


HISTORIQUE_DB = Path(__file__).with_name("historique.db")


def ouvrir_historique() -> sqlite3.Connection:
    db = sqlite3.connect(HISTORIQUE_DB)
    db.execute(
        "CREATE TABLE IF NOT EXISTS analyses "
        "(id INTEGER PRIMARY KEY, date TEXT, verdict_global TEXT, message_resume TEXT, zones TEXT)"
    )
    return db


def enregistrer_analyse(resultat: dict) -> None:
    """Garde le résultat, jamais la photo. Une panne de l'historique ne bloque pas le contrôle."""
    try:
        with closing(ouvrir_historique()) as db, db:
            db.execute(
                "INSERT INTO analyses (date, verdict_global, message_resume, zones) VALUES (?, ?, ?, ?)",
                (
                    datetime.now().isoformat(sep=" ", timespec="seconds"),
                    resultat["verdict_global"],
                    resultat["message_resume"],
                    json.dumps(resultat["zones"], ensure_ascii=False),
                ),
            )
    except sqlite3.Error:
        logging.exception("Analyse non enregistrée dans l'historique")


@app.get("/historique", summary="Historique des analyses réalisées")
def historique(
    limite: int = Query(50, ge=1, le=500, description="Nombre maximum d'analyses affichées"),
    verdict: Literal["CONFORME", "A_VERIFIER", "NON_CONFORME"] | None = Query(
        None, description="N'afficher que ce verdict"
    ),
):
    """Analyses de la plus récente à la plus ancienne. Les photos ne sont pas conservées."""
    with closing(ouvrir_historique()) as db:
        db.row_factory = sqlite3.Row
        filtre = "WHERE ? IS NULL OR verdict_global = ?"
        total = db.execute(f"SELECT COUNT(*) FROM analyses {filtre}", (verdict, verdict)).fetchone()[0]
        lignes = db.execute(
            f"SELECT * FROM analyses {filtre} ORDER BY id DESC LIMIT ?", (verdict, verdict, limite)
        ).fetchall()
    return {"total": total, "analyses": [{**dict(l), "zones": json.loads(l["zones"])} for l in lignes]}


@app.get("/")
def health_check():
    return {"status": "ok", "service": "API Contrôle Vestimentaire ENSPY"}

@app.post("/analyser-image")
# "def" et non "async def" : l'appel à Gemini est bloquant, FastAPI l'exécute alors dans un thread.
def analyser_image(file: UploadFile = File(...)):
    if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(status_code=400, detail="Format d'image non supporté (JPG, PNG, WEBP).")

    image_bytes = file.file.read()
    if len(image_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image trop volumineuse (max 5 Mo).")

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=[
                types.Part.from_bytes(data=image_bytes, mime_type=file.content_type),
                SYSTEM_PROMPT,
            ],
            config=types.GenerateContentConfig(
                response_mime_type="application/json"
            ),
        )
        resultat = normaliser_resultat(json.loads(response.text))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de l'analyse : {str(e)}")

    enregistrer_analyse(resultat)
    return resultat
