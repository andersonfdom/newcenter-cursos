"""API da NewCenter Cursos (FastAPI).

Endpoints:
- GET  /api/health
- GET  /api/courses?q=&categoria=&modalidade=
- GET  /api/courses/{slug}
- GET  /api/categories
- POST /api/leads
- POST /api/recommend
"""

import os
import re
import sqlite3
import unicodedata
from datetime import datetime, timezone
from pathlib import Path

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, field_validator

from .data import CATEGORIES, COURSES

app = FastAPI(title="NewCenter Cursos API", version="1.0.0")

_origins = os.getenv(
    "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
).split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in _origins if o.strip()],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


def _norm(text: str) -> str:
    """Remove acentos e baixa a caixa, para busca tolerante."""
    return "".join(
        c for c in unicodedata.normalize("NFKD", text.lower())
        if not unicodedata.combining(c)
    )


def _public(course: dict) -> dict:
    return {k: v for k, v in course.items() if k not in ("keywords", "objectives")}


@app.get("/api/health")
def health():
    return {"status": "ok", "courses": len(COURSES)}


@app.get("/api/categories")
def categories():
    return {"categories": CATEGORIES}


@app.get("/api/courses")
def list_courses(
    q: str = Query(default=""),
    categoria: str = Query(default=""),
    modalidade: str = Query(default=""),
):
    result = COURSES
    if q.strip():
        needle = _norm(q.strip())
        result = [
            c for c in result
            if needle in _norm(f"{c['title']} {c['category']} {c['keywords']}")
        ]
    if categoria.strip():
        result = [c for c in result if _norm(c["category"]) == _norm(categoria.strip())]
    if modalidade.strip():
        wanted = _norm(modalidade.strip())
        if wanted == "confirmar":
            result = [c for c in result if c["modality"] is None]
        else:
            result = [
                c for c in result
                if c["modality"] is not None and _norm(c["modality"]) == wanted
            ]
    return {"total": len(result), "courses": [_public(c) for c in result]}


@app.get("/api/courses/{slug}")
def course_detail(slug: str):
    for course in COURSES:
        if course["slug"] == slug:
            return _public(course)
    raise HTTPException(status_code=404, detail="Curso não encontrado.")


# ---------------------------------------------------------------- leads
class LeadIn(BaseModel):
    nome: str = Field(min_length=2, max_length=120)
    contato: str = Field(min_length=5, max_length=120)
    curso_slug: str | None = Field(default=None, max_length=120)
    mensagem: str | None = Field(default=None, max_length=1000)

    @field_validator("contato")
    @classmethod
    def contato_valido(cls, value: str) -> str:
        value = value.strip()
        is_email = re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", value) is not None
        digits = re.sub(r"\D", "", value)
        is_phone = 10 <= len(digits) <= 13
        if not (is_email or is_phone):
            raise ValueError("Informe um e-mail válido ou WhatsApp com DDD.")
        return value

    @field_validator("nome")
    @classmethod
    def nome_valido(cls, value: str) -> str:
        return value.strip()


def _db_path() -> Path:
    return Path(os.getenv("LEADS_DB_PATH", "data/leads.db"))


def _save_lead(lead: LeadIn) -> int:
    path = _db_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(path) as conn:
        conn.execute(
            """CREATE TABLE IF NOT EXISTS leads (
                   id INTEGER PRIMARY KEY AUTOINCREMENT,
                   nome TEXT NOT NULL,
                   contato TEXT NOT NULL,
                   curso_slug TEXT,
                   mensagem TEXT,
                   criado_em TEXT NOT NULL
               )"""
        )
        cursor = conn.execute(
            "INSERT INTO leads (nome, contato, curso_slug, mensagem, criado_em)"
            " VALUES (?, ?, ?, ?, ?)",
            (
                lead.nome,
                lead.contato,
                lead.curso_slug,
                lead.mensagem,
                datetime.now(timezone.utc).isoformat(),
            ),
        )
        return int(cursor.lastrowid)


@app.post("/api/leads", status_code=201)
def create_lead(lead: LeadIn):
    if lead.curso_slug and lead.curso_slug not in {c["slug"] for c in COURSES}:
        raise HTTPException(status_code=422, detail="Curso de interesse inválido.")
    lead_id = _save_lead(lead)
    return {"id": lead_id, "status": "recebido"}


# ---------------------------------------------------------------- quiz
class RecommendIn(BaseModel):
    objetivo: str = Field(min_length=2, max_length=60)
    area: str = Field(default="", max_length=80)
    formato: str = Field(default="", max_length=30)


@app.post("/api/recommend")
def recommend(payload: RecommendIn):
    scored = []
    for course in COURSES:
        score = 0
        reasons = []
        if payload.area and _norm(course["category"]) == _norm(payload.area):
            score += 3
            reasons.append(f"é da área de {course['category']}")
        if payload.objetivo in course["objectives"]:
            score += 2
            reasons.append("combina com o seu objetivo")
        if payload.formato:
            if course["modality"] is None:
                score += 1
                reasons.append("modalidade a confirmar com a escola")
            elif _norm(course["modality"]) == _norm(payload.formato):
                score += 1
                reasons.append(f"formato {course['modality'].lower()}")
        if score:
            scored.append((score, course, reasons))
    scored.sort(key=lambda item: (-item[0], item[1]["title"]))
    top = scored[:6]
    return {
        "recommendations": [
            {
                **_public(course),
                "score": score,
                "reason": "Recomendado porque " + " e ".join(reasons) + ".",
            }
            for score, course, reasons in top
        ]
    }


# ------------------------------------------------- frontend (deploy único)
# Em produção (Dockerfile da raiz), o build do React é copiado para
# FRONTEND_DIST e servido pelo próprio FastAPI: um serviço só, sem CORS.
_frontend_dist = Path(os.getenv("FRONTEND_DIST", "frontend-dist"))
if (_frontend_dist / "index.html").exists():
    _assets = _frontend_dist / "assets"
    if _assets.exists():
        app.mount("/assets", StaticFiles(directory=_assets), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def spa(full_path: str):
        candidate = _frontend_dist / full_path
        if full_path and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(_frontend_dist / "index.html")
