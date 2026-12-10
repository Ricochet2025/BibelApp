FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt
COPY backend/app.py backend/budget.py backend/editions.py backend/scripture.py backend/commentary.py backend/glossary.py backend/people.py backend/profiles.py backend/AGENTS.md backend/
COPY Sources/Charakterbibliothek/Personengleichsetzungen.json Sources/Charakterbibliothek/Personengleichsetzungen.json
COPY Sources/Bibelglossar.json Sources/Bibelglossar.json
COPY Sources/Theologische-Auslegung/Quellenregister.json Sources/Theologische-Auslegung/Quellenregister.json
COPY alt/app/assets/bibel.sqlite alt/app/assets/bibel.sqlite
COPY src/data/bookNames.json src/data/bookNames.json
COPY src/data/editionCatalog.json src/data/editionCatalog.json
COPY src/data/editions/ src/data/editions/
USER 65534:65534
CMD ["python", "-m", "uvicorn", "backend.app:app", "--host", "0.0.0.0", "--port", "8000", "--no-access-log"]
