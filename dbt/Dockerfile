FROM python:3.12-slim

WORKDIR /usr/app/dbt
ENV PYTHONUNBUFFERED=1
ENV DBT_PROFILES_DIR=/usr/app/dbt

RUN apt-get update && apt-get install -y --no-install-recommends git && rm -rf /var/lib/apt/lists/*

COPY requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt

COPY . /usr/app/dbt

ENTRYPOINT ["dbt"]
CMD ["build"]
