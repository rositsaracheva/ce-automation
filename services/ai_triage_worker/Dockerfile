FROM python:3.12-slim

WORKDIR /app
ENV PYTHONUNBUFFERED=1
ENV PYTHONPATH=/app/services

COPY services/ai_triage_worker/requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt

COPY services/common /app/services/common
COPY services/ai_triage_worker /app/services/ai_triage_worker

CMD ["python", "/app/services/ai_triage_worker/worker.py"]
