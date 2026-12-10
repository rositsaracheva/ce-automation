FROM python:3.12-slim

WORKDIR /app
ENV PYTHONUNBUFFERED=1
ENV PYTHONPATH=/app/services

COPY services/data_generator/requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt

COPY services/common /app/services/common
COPY services/data_generator /app/services/data_generator

CMD ["python", "/app/services/data_generator/seed_databases.py"]
