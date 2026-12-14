# Python alvo do projeto: 3.13.17 (ver .python-version).
# Verificação em 14/12/2026: a listagem oficial do Docker Hub já mostrava
# 3.13.18-slim como tag corrente da linha 3.13; a 3.13.17 existiu
# (PYTHON_VERSION=3.13.17 em imagens publicadas), mas a tag exata
# python:3.13.17-slim não pôde ser confirmada na listagem atual e não há
# Docker no ambiente de desenvolvimento para testar o pull.
# Se o pull da tag exata falhar, troque para python:3.13-slim.
FROM python:3.13.17-slim

WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app
RUN mkdir -p data && useradd --create-home appuser && chown -R appuser /app
USER appuser

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
