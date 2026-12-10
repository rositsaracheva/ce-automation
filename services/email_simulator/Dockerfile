FROM python:3.12-slim

WORKDIR /app
ENV PYTHONUNBUFFERED=1
ENV PYTHONPATH=/app/services

COPY services/email_simulator/requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt

COPY services/common /app/services/common
COPY services/email_simulator /app/services/email_simulator

CMD ["python", "/app/services/email_simulator/simulator.py"]
