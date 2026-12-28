// SPDX-License-Identifier: Apache-2.0
// Layer 08: open-source building blocks of an enterprise-built data lake or warehouse.

const STACK: [area: string, tools: string][] = [
  ['Storage', 'MinIO, Ceph, SeaweedFS'],
  ['File formats', 'Apache Parquet, ORC, Avro'],
  ['Table formats', 'Apache Iceberg, Delta Lake, Apache Hudi'],
  ['Catalog', 'Apache Polaris, Project Nessie, Unity Catalog (OSS), Hive Metastore'],
  ['Ingestion', 'Airbyte, Debezium (CDC), Apache Kafka / Redpanda, Apache NiFi'],
  ['Processing & transform', 'Apache Spark, Apache Flink, dbt Core, SQLMesh'],
  ['Query & OLAP', 'Trino, Presto, DuckDB, ClickHouse, Apache StarRocks / Doris'],
  ['Orchestration', 'Apache Airflow, Dagster, Prefect'],
  ['Quality & governance', 'Great Expectations, Soda Core, OpenMetadata / DataHub, Apache Ranger, OPA'],
  ['BI & notebooks', 'Apache Superset, Metabase, JupyterHub'],
  ['Infra & observability', 'Kubernetes, Prometheus, Grafana, OpenTelemetry'],
];

export function OpenDataStackView() {
  return (
    <figure className="mt-6 rounded-[13px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
      <figcaption className="font-[family-name:var(--font-mono)] text-[9px] font-bold tracking-[0.1em] uppercase text-[var(--color-text-label)]">
        Custom data lake / warehouse · open-source stack
      </figcaption>
      <dl className="mt-3 flex flex-col gap-1.5">
        {STACK.map(([area, tools]) => (
          <div key={area} className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1 sm:gap-3 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-card)] p-2.5">
            <dt className="text-[11.5px] font-semibold text-[var(--color-text-primary)]">{area}</dt>
            <dd className="text-[11.5px] leading-[1.45] text-[var(--color-text-secondary)]">{tools}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
