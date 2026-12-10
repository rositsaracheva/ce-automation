.PHONY: generate seed dbt-build up down logs reset replay dashboard

-include .env
export

DATABRICKS_PROFILE ?=

generate:
	uv run --with openai --with python-dotenv --with json-repair python3 services/data_generator/generate_dataset.py

seed:
	@bash -c 'source scripts/refresh_databricks_oauth.sh "$(DATABRICKS_PROFILE)" && docker compose up --build --exit-code-from seeder seeder'

dbt-build:
	@bash -c 'source scripts/refresh_databricks_oauth.sh "$(DATABRICKS_PROFILE)" && docker compose --profile dbt run --rm dbt build'

dashboard:
	./databricks/dashboard/deploy_dashboard.sh "$(DATABRICKS_PROFILE)"

up:
	@bash -c 'source scripts/refresh_databricks_oauth.sh "$(DATABRICKS_PROFILE)" && docker compose up --build'

replay:
	./scripts/replay_simulation.sh "$(DATABRICKS_PROFILE)"

reset:
	@bash -c 'source scripts/refresh_databricks_oauth.sh "$(DATABRICKS_PROFILE)" && RESET_SIMULATION=true SIMULATOR_RESET=true docker compose up --build'

down:
	docker compose down -v

logs:
	docker compose logs -f email-simulator ai-triage-worker
