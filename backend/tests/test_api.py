import os

os.environ["LEADS_DB_PATH"] = "/tmp/newcenter-test-leads.db"

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402

client = TestClient(app)


def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["courses"] >= 36


def test_list_courses_has_real_catalog_without_invented_price():
    response = client.get("/api/courses")
    assert response.status_code == 200
    body = response.json()
    assert body["total"] >= 36
    # Nenhum preço foi observado no site atual: nada pode ser inventado.
    assert all(c["price_brl"] is None for c in body["courses"])


def test_search_and_filters():
    response = client.get("/api/courses", params={"q": "solda"})
    titles = [c["title"] for c in response.json()["courses"]]
    assert "Solda TIG" in titles and "Solda MIG/MAG" in titles

    response = client.get("/api/courses", params={"categoria": "Beleza"})
    assert response.json()["total"] == 3

    # Modalidade não observada = "confirmar"; presencial não inventa cursos.
    response = client.get("/api/courses", params={"modalidade": "confirmar"})
    assert response.json()["total"] >= 36
    response = client.get("/api/courses", params={"modalidade": "presencial"})
    assert response.json()["total"] == 0


def test_observed_workload_is_kept():
    response = client.get("/api/courses/solda-mig-mag")
    assert response.status_code == 200
    assert response.json()["workload_hours"] == 32


def test_course_detail_404():
    assert client.get("/api/courses/nao-existe").status_code == 404


def test_categories():
    response = client.get("/api/categories")
    assert response.status_code == 200
    assert "Tecnologia" in response.json()["categories"]


def test_lead_valid():
    response = client.post(
        "/api/leads",
        json={
            "nome": "Maria Silva",
            "contato": "(43) 99999-0000",
            "curso_slug": "power-bi",
            "mensagem": "Quero saber turmas e valores.",
        },
    )
    assert response.status_code == 201
    assert response.json()["status"] == "recebido"


def test_lead_invalid_contact():
    response = client.post(
        "/api/leads", json={"nome": "Maria", "contato": "abc"}
    )
    assert response.status_code == 422


def test_lead_invalid_course():
    response = client.post(
        "/api/leads",
        json={"nome": "Maria", "contato": "maria@exemplo.com",
              "curso_slug": "curso-inventado"},
    )
    assert response.status_code == 422


def test_recommend():
    response = client.post(
        "/api/recommend",
        json={"objetivo": "negocio-proprio", "area": "Beleza",
              "formato": "presencial"},
    )
    assert response.status_code == 200
    recommendations = response.json()["recommendations"]
    assert recommendations
    assert recommendations[0]["category"] == "Beleza"
    assert all(r["reason"] for r in recommendations)


def test_courses_have_image_url_from_current_site():
    response = client.get("/api/courses")
    assert response.status_code == 200
    for course in response.json()["courses"]:
        assert "image_url" in course
        if course["image_url"] is not None:
            assert course["image_url"].startswith(
                "https://www.newcentercursos.com/wp-content/uploads/"
            )
    # Casamento por slug (com aliases) cobriu o catálogo inteiro.
    assert all(c["image_url"] for c in response.json()["courses"])
