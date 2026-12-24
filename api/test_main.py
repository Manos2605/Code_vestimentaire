"""Tests de l'API avec un faux client Gemini (aucun appel réseau). Lancer : python -m pytest"""
import json
import os
import threading
from concurrent.futures import ThreadPoolExecutor
from types import SimpleNamespace

os.environ["GEMINI_API_KEY"] = "cle-de-test"  # la vraie clé n'est jamais utilisée ici

import pytest
from fastapi.testclient import TestClient

import main

ZONES = ["tete", "haut", "bas", "chaussures"]


def reponse(verdict="CONFORME", **statuts):
    zones = {z: {"statut": statuts.get(z, "CONFORME"), "motif": "ok"} for z in ZONES}
    return {"verdict_global": verdict, "message_resume": "Message de Gemini.", "zones": zones}


@pytest.fixture(autouse=True)
def historique_temporaire(monkeypatch, tmp_path):
    """Les tests n'écrivent jamais dans le vrai historique."""
    monkeypatch.setattr(main, "HISTORIQUE_DB", tmp_path / "historique.db", raising=False)


@pytest.fixture
def analyser(monkeypatch):
    def _analyser(donnees):
        def generate_content(**kwargs):
            _analyser.contents = kwargs["contents"]
            return SimpleNamespace(text=json.dumps(donnees))

        faux = SimpleNamespace(models=SimpleNamespace(generate_content=generate_content))
        monkeypatch.setattr(main, "client", faux)
        r = TestClient(main.app).post("/analyser-image", files={"file": ("p.jpg", b"x", "image/jpeg")})
        assert r.status_code == 200, r.text
        return r.json()

    return _analyser


@pytest.mark.parametrize("annonce, statuts, attendu", [
    ("CONFORME", {"tete": "NON_CONFORME"}, "NON_CONFORME"),
    ("CONFORME", {"chaussures": "A_VERIFIER"}, "A_VERIFIER"),
    ("CONFORME", {"tete": "A_VERIFIER", "bas": "NON_CONFORME"}, "NON_CONFORME"),
    ("NON_CONFORME", {}, "CONFORME"),
])
def test_verdict_global_calcule_depuis_les_zones(analyser, annonce, statuts, attendu):
    data = analyser(reponse(annonce, **statuts))
    assert data["verdict_global"] == attendu
    assert data["message_resume"] != "Message de Gemini."  # il contredirait le verdict


def test_message_de_gemini_conserve_si_verdict_coherent(analyser):
    assert analyser(reponse())["message_resume"] == "Message de Gemini."


def test_zone_absente_devient_a_verifier(analyser):
    donnees = reponse()
    del donnees["zones"]["chaussures"]
    data = analyser(donnees)
    assert data["zones"]["chaussures"] == {"statut": "A_VERIFIER", "motif": "Zone non analysée."}
    assert data["verdict_global"] == "A_VERIFIER"


def test_statut_inconnu_devient_a_verifier(analyser):
    data = analyser(reponse(haut="PEUT_ETRE"))
    assert data["zones"]["haut"]["statut"] == "A_VERIFIER"
    assert data["verdict_global"] == "A_VERIFIER"


@pytest.mark.parametrize("regle", ["pantalon slim", "barbe"])
def test_regle_transmise_a_gemini(analyser, regle):
    analyser(reponse())
    assert regle in analyser.contents[1].lower()


def test_trois_analyses_en_parallele(monkeypatch):
    # La barrière ne s'ouvre que si les 3 appels à Gemini sont en cours en même temps.
    barriere = threading.Barrier(3, timeout=3)

    def generate_content(**kwargs):
        barriere.wait()
        return SimpleNamespace(text=json.dumps(reponse()))

    faux = SimpleNamespace(models=SimpleNamespace(generate_content=generate_content))
    monkeypatch.setattr(main, "client", faux)
    with TestClient(main.app) as c, ThreadPoolExecutor(3) as pool:
        envoi = lambda _: c.post("/analyser-image", files={"file": ("p.jpg", b"x", "image/jpeg")}).status_code
        assert list(pool.map(envoi, range(3))) == [200, 200, 200]


@pytest.mark.parametrize("contenu, mime", [(b"x", "application/pdf"), (b"x" * (5 * 1024 * 1024 + 1), "image/jpeg")],
                         ids=["pdf", "plus_de_5_mo"])
def test_fichier_invalide_refuse(contenu, mime):
    r = TestClient(main.app).post("/analyser-image", files={"file": ("f", contenu, mime)})
    assert r.status_code == 400


def lire_historique(**params):
    r = TestClient(main.app).get("/historique", params=params)
    assert r.status_code == 200, r.text
    return r.json()


def test_historique_vide():
    assert lire_historique() == {"total": 0, "analyses": []}


def test_historique_plus_recent_en_premier(analyser):
    analyser(reponse())
    analyser(reponse(chaussures="NON_CONFORME"))
    data = lire_historique()
    assert data["total"] == 2
    assert [a["verdict_global"] for a in data["analyses"]] == ["NON_CONFORME", "CONFORME"]
    derniere = data["analyses"][0]
    assert set(derniere) == {"id", "date", "verdict_global", "message_resume", "zones"}  # pas de photo
    assert derniere["zones"]["chaussures"]["statut"] == "NON_CONFORME"


def test_historique_filtre_et_limite(analyser):
    for statut in ["CONFORME", "NON_CONFORME", "NON_CONFORME"]:
        analyser(reponse(bas=statut))
    data = lire_historique(verdict="NON_CONFORME", limite=1)
    assert data["total"] == 2
    assert len(data["analyses"]) == 1


def test_historique_en_panne_ne_bloque_pas_l_analyse(analyser, monkeypatch, tmp_path):
    monkeypatch.setattr(main, "HISTORIQUE_DB", tmp_path / "dossier_absent" / "h.db", raising=False)
    assert analyser(reponse())["verdict_global"] == "CONFORME"


def test_historique_visible_dans_la_doc():
    assert "/historique" in TestClient(main.app).get("/openapi.json").json()["paths"]
