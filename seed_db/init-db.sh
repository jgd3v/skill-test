#!/bin/bash
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    SELECT 'CREATE DATABASE school_mgmt'
    WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'school_mgmt');
EOSQL

echo "Initializing school_mgmt database..."

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "school_mgmt" < /docker-entrypoint-initdb.d/02-tables.sql

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "school_mgmt" < /docker-entrypoint-initdb.d/03-seed-db.sql

echo "Database initialization completed successfully!"