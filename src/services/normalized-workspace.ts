import 'server-only';
import type { NeonQueryFunction } from '@neondatabase/serverless';

/** Project an advisor snapshot into relational tables using the resolved owner identity. */
export async function writeNormalizedWorkspace(sql: NeonQueryFunction<false, false>, id: string, snapshot: Record<string, unknown>, owner: string, subject: string): Promise<void> {
  const advisor = snapshot.advisor && typeof snapshot.advisor === 'object' && !Array.isArray(snapshot.advisor)
    ? snapshot.advisor as Record<string, unknown> : {};
  const data = JSON.stringify(advisor);
  const architecture = JSON.stringify(Array.isArray(snapshot.architecture) ? snapshot.architecture : []);
  await sql.transaction([
    sql.query(`INSERT INTO users(id, auth_subject) VALUES ($1::uuid, $2) ON CONFLICT (id) DO NOTHING`, [owner, subject]),
    sql.query(`INSERT INTO organizations(id, name, industry, created_by_user_id) VALUES ($1::uuid, left(coalesce($2::jsonb->>'orgName','Your Enterprise'),200), left($2::jsonb->>'industry',120), $3::uuid) ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, industry=EXCLUDED.industry, updated_at=now()`, [id, data, owner]),
    sql.query(`INSERT INTO advisor_workspaces(id, organization_id, owner_user_id) VALUES ($1::uuid,$1::uuid,$2::uuid) ON CONFLICT (id) DO UPDATE SET updated_at=now()`, [id, owner]),
    sql.query(`INSERT INTO organization_members(organization_id,user_id,role) VALUES ($1::uuid,$2::uuid,'owner') ON CONFLICT DO NOTHING`, [id, owner]),
    sql.query(`INSERT INTO workspace_settings(workspace_id,organization_context,scope,currency,revenue_millions,ftes,loaded_cost_thousands,adoption_percent,ambition,confidence,desired_use_case_count,desired_automations,priority_outcomes,constraints,active_tab,selected_item_index,journey_mode,journey_step,journey_completed,snapshot) VALUES ($1::uuid,coalesce($2::jsonb->>'organizationContext',''),coalesce($2::jsonb->>'scope','Whole organization'),coalesce($2::jsonb->>'currency','$'),coalesce(($2::jsonb#>>'{assumptions,revenue}')::float8,500),coalesce(($2::jsonb#>>'{assumptions,ftes}')::int,200),coalesce(($2::jsonb#>>'{assumptions,loadedCost}')::float8,95),coalesce(($2::jsonb#>>'{assumptions,adoption}')::int,6),coalesce($2::jsonb#>>'{assumptions,ambition}','Balanced'),coalesce($2::jsonb#>>'{assumptions,confidence}','Expected'),coalesce(($2::jsonb->>'desiredUseCaseCount')::int,6),coalesce($2::jsonb->>'automateText',''),coalesce($2::jsonb->>'goalsText',''),coalesce($2::jsonb->>'constraintText',''),coalesce($2::jsonb->>'activeTab','case'),coalesce(($2::jsonb->>'selectedItemIndex')::int,0),coalesce(($2::jsonb->>'journeyMode')::journey_mode,'guided'),coalesce(($2::jsonb->>'journeyStep')::int,1),coalesce(($2::jsonb->>'journeyCompleted')::boolean,false),$2::jsonb) ON CONFLICT (workspace_id) DO UPDATE SET organization_context=EXCLUDED.organization_context,scope=EXCLUDED.scope,currency=EXCLUDED.currency,revenue_millions=EXCLUDED.revenue_millions,ftes=EXCLUDED.ftes,loaded_cost_thousands=EXCLUDED.loaded_cost_thousands,adoption_percent=EXCLUDED.adoption_percent,ambition=EXCLUDED.ambition,confidence=EXCLUDED.confidence,desired_use_case_count=EXCLUDED.desired_use_case_count,desired_automations=EXCLUDED.desired_automations,priority_outcomes=EXCLUDED.priority_outcomes,constraints=EXCLUDED.constraints,active_tab=EXCLUDED.active_tab,selected_item_index=EXCLUDED.selected_item_index,journey_mode=EXCLUDED.journey_mode,journey_step=EXCLUDED.journey_step,journey_completed=EXCLUDED.journey_completed,snapshot=EXCLUDED.snapshot,updated_at=now()`, [id, data]),
    sql.query(`INSERT INTO generation_runs(id,workspace_id,status,provider,model_id,input_snapshot,narrative,decision_trace,memory_insights,completed_at) SELECT md5($1::text||':generation:'||md5(coalesce($2::jsonb->'useCases','[]'::jsonb)::text||coalesce($2::jsonb->>'recommendationNarrative','')))::uuid,$1::uuid,'succeeded',left(coalesce($2::jsonb#>>'{decisionTrace,provider}','model'),80),left($2::jsonb#>>'{decisionTrace,calls,0,model}',200),$2::jsonb,$2::jsonb->>'recommendationNarrative',$2::jsonb->'decisionTrace',coalesce($2::jsonb->'retrievedMemoryInsights','[]'::jsonb),now() WHERE $2::jsonb->>'recommendationStatus'='ready' ON CONFLICT (id) DO NOTHING`, [id, data]),
    sql.query(`INSERT INTO journey_events(workspace_id,user_id,step,step_label,completed) SELECT $1::uuid,$3::uuid,coalesce(($2::jsonb->>'journeyStep')::int,1),'Step '||coalesce($2::jsonb->>'journeyStep','1'),coalesce(($2::jsonb->>'journeyCompleted')::boolean,false) WHERE (SELECT step FROM journey_events WHERE workspace_id=$1::uuid ORDER BY event_at DESC LIMIT 1) IS DISTINCT FROM coalesce(($2::jsonb->>'journeyStep')::int,1)`, [id, data, owner]),
    sql.query(`DELETE FROM use_cases WHERE workspace_id=$1::uuid`, [id]),
    sql.query(`INSERT INTO use_cases(id,workspace_id,sort_order,included_in_plan,department,value_area,title,headline,kind,ftes_share,capacity_gain,revenue_share,revenue_lift,investment_base,metric_label,problem,signal,opportunity,steps,business_value,speed,feasibility,discovery) SELECT md5($1::text||':use-case:'|| (ord-1)::text)::uuid,$1::uuid,ord-1,coalesce(($2::jsonb->'planIncluded'->(ord-1)::int)::boolean,true),left(coalesce(item->>'dept',''),100),left(coalesce(item->>'valueArea',''),80),left(coalesce(item->>'title',''),160),left(coalesce(item->>'headline',''),32),coalesce((item->>'kind')::use_case_kind,'cost'),(item->>'ftesShare')::float8,(item->>'capacityGain')::float8,(item->>'revShare')::float8,(item->>'revLift')::float8,coalesce((item->>'investBase')::float8,0),left(coalesce(item->>'metricLabel',''),240),coalesce(item->>'problem',''),coalesce(item->>'signal',''),coalesce(item->>'opportunity',''),coalesce(item->'steps','[]'::jsonb),coalesce((item->>'businessValue')::priority_rating,'Medium'),coalesce((item->>'speed')::priority_rating,'Medium'),coalesce((item->>'feasibility')::priority_rating,'Medium'),item->'discovery' FROM jsonb_array_elements(coalesce($2::jsonb->'useCases','[]'::jsonb)) WITH ORDINALITY AS cases(item,ord)`, [id, data]),
    sql.query(`INSERT INTO use_case_research_sources(use_case_id,title,publisher,published,url,outlook,decision_rule,requirements) SELECT md5($1::text||':use-case:'||(ord-1)::text)::uuid,left(coalesce(item#>>'{research,title}',''),500),left(item#>>'{research,source}',240),left(item#>>'{research,published}',100),item#>>'{research,sourceUrl}',item#>>'{research,outlook}',item#>>'{research,decisionRule}',coalesce(item#>'{research,requirements}','[]'::jsonb) FROM jsonb_array_elements(coalesce($2::jsonb->'useCases','[]'::jsonb)) WITH ORDINALITY AS cases(item,ord) WHERE item#>>'{research,sourceUrl}' IS NOT NULL`, [id, data]),
    sql.query(`DELETE FROM capability_assessments WHERE workspace_id=$1::uuid`, [id]),
    sql.query(`INSERT INTO capability_assessments(workspace_id,layer_number,maturity_level) SELECT $1::uuid,lpad(ord::text,2,'0'),value::int FROM jsonb_array_elements_text(coalesce($2::jsonb->'maturityLevels','[]'::jsonb)) WITH ORDINALITY AS levels(value,ord)`, [id, data]),
    sql.query(`DELETE FROM tech_stack_decisions WHERE workspace_id=$1::uuid`, [id]),
    sql.query(`INSERT INTO tech_stack_decisions(workspace_id,layer_number,option_index) SELECT $1::uuid,lpad(ord::text,2,'0'),value::int FROM jsonb_array_elements_text(coalesce($2::jsonb->'stackChoices','[]'::jsonb)) WITH ORDINALITY AS choices(value,ord)`, [id, data]),
    sql.query(`DELETE FROM adr_decisions WHERE workspace_id=$1::uuid`, [id]),
    sql.query(`INSERT INTO adr_decisions(workspace_id,adr_number,option_index) SELECT $1::uuid,lpad(ord::text,2,'0'),value::int FROM jsonb_array_elements_text(coalesce($2::jsonb->'adrChoices','[]'::jsonb)) WITH ORDINALITY AS choices(value,ord)`, [id, data]),
    sql.query(`DELETE FROM memory_decisions WHERE workspace_id=$1::uuid`, [id]),
    sql.query(`INSERT INTO memory_decisions(workspace_id,memory_type,option_index,management_option_id) SELECT $1::uuid,left(key,32),value::int,left($2::jsonb->'memoryManagement'->>key,160) FROM jsonb_each_text(coalesce($2::jsonb->'memoryChoices','{}'::jsonb))`, [id, data]),
    sql.query(`DELETE FROM architecture_selections WHERE workspace_id=$1::uuid`, [id]),
    sql.query(`INSERT INTO architecture_selections(workspace_id,layer_number,option_id,option_snapshot) SELECT $1::uuid,left(item->>'layerNum',8),left(item->>'optionId',160),item FROM jsonb_array_elements($2::jsonb) AS choices(item)`, [id, architecture]),
    sql.query(`INSERT INTO advisor_workspace_snapshots(id,kind,snapshot) VALUES ($1::uuid,'advisor',$2::jsonb) ON CONFLICT (id) DO UPDATE SET snapshot=EXCLUDED.snapshot,updated_at=now()`, [id, JSON.stringify(snapshot)]),
  ]);
}

/** Load durable decisions from relational rows; retain draft-only UI fields in the snapshot. */
export async function readNormalizedWorkspace(sql: NeonQueryFunction<false, false>, id: string, snapshot: Record<string, unknown>): Promise<Record<string, unknown> | null> {
  const exists = await sql.query('SELECT 1 FROM advisor_workspaces WHERE id=$1::uuid', [id]);
  if (!exists.length) return null;
  const [cases, sources, maturity, stack, adrs, memory, architecture] = await Promise.all([
    sql.query('SELECT * FROM use_cases WHERE workspace_id=$1::uuid ORDER BY sort_order', [id]),
    sql.query('SELECT source.* FROM use_case_research_sources source JOIN use_cases use_case ON use_case.id=source.use_case_id WHERE use_case.workspace_id=$1::uuid', [id]),
    sql.query('SELECT * FROM capability_assessments WHERE workspace_id=$1::uuid ORDER BY layer_number', [id]),
    sql.query('SELECT * FROM tech_stack_decisions WHERE workspace_id=$1::uuid ORDER BY layer_number', [id]),
    sql.query('SELECT * FROM adr_decisions WHERE workspace_id=$1::uuid ORDER BY adr_number', [id]),
    sql.query('SELECT * FROM memory_decisions WHERE workspace_id=$1::uuid', [id]),
    sql.query('SELECT layer_number,option_id FROM architecture_selections WHERE workspace_id=$1::uuid ORDER BY layer_number,option_id', [id]),
  ]);
  const advisor = { ...(snapshot.advisor && typeof snapshot.advisor === 'object' ? snapshot.advisor as Record<string, unknown> : {}) };
  if (cases.length) {
    const researchByCase = new Map(sources.map((source) => [source.use_case_id, {
      source: source.publisher, title: source.title, published: source.published,
      sourceUrl: source.url, outlook: source.outlook, decisionRule: source.decision_rule,
      requirements: source.requirements,
    }]));
    advisor.useCases = cases.map((row) => ({
      dept: row.department, valueArea: row.value_area, title: row.title, headline: row.headline, kind: row.kind,
      ftesShare: row.ftes_share ?? undefined, capacityGain: row.capacity_gain ?? undefined,
      revShare: row.revenue_share ?? undefined, revLift: row.revenue_lift ?? undefined,
      investBase: row.investment_base, metricLabel: row.metric_label,
      problem: row.problem, signal: row.signal, opportunity: row.opportunity, steps: row.steps,
      businessValue: row.business_value, speed: row.speed, feasibility: row.feasibility,
      ...(row.discovery ? { discovery: row.discovery } : {}),
      ...(researchByCase.has(row.id) ? { research: researchByCase.get(row.id) } : {}),
    }));
    advisor.planIncluded = cases.map((row) => row.included_in_plan);
  }
  if (maturity.length) advisor.maturityLevels = maturity.map((row) => row.maturity_level);
  if (stack.length) advisor.stackChoices = stack.map((row) => row.option_index);
  if (adrs.length) advisor.adrChoices = adrs.map((row) => row.option_index);
  if (memory.length) {
    advisor.memoryChoices = Object.fromEntries(memory.map((row) => [row.memory_type, row.option_index]));
    advisor.memoryManagement = Object.fromEntries(memory.map((row) => [row.memory_type, row.management_option_id]));
  }
  return { ...snapshot, advisor, architecture: architecture.map((row) => ({ layerNum: row.layer_number, optionId: row.option_id })) };
}

export async function writeNormalizedFactoryWorkspace(sql: NeonQueryFunction<false, false>, id: string, snapshot: Record<string, unknown>, owner: string, subject: string): Promise<void> {
  const data = JSON.stringify(snapshot);
  await sql.transaction([
    sql.query(`INSERT INTO users(id,auth_subject) VALUES ($1::uuid,$2) ON CONFLICT (id) DO NOTHING`, [owner, subject]),
    sql.query(`INSERT INTO dark_factory_workspaces(id,owner_user_id,organization_name,current_step,snapshot) VALUES ($1::uuid,$3::uuid,left(coalesce($2::jsonb->>'organizationName','Your Enterprise'),200),coalesce(($2::jsonb->>'currentStep')::int,1),$2::jsonb) ON CONFLICT (id) DO UPDATE SET organization_name=EXCLUDED.organization_name,current_step=EXCLUDED.current_step,snapshot=EXCLUDED.snapshot,updated_at=now()`, [id, data, owner]),
    sql.query(`INSERT INTO dark_factory_jev_runs(id,workspace_id,stage,model_id,input_snapshot,output,trace) SELECT md5($1::text||':charter:'||md5(($2::jsonb->'charterAssessment')::text))::uuid,$1::uuid,'charter',left($2::jsonb#>>'{charterAssessment,model}',200),$2::jsonb,$2::jsonb->'charterAssessment',coalesce($2::jsonb#>'{charterAssessment,trace}','{}'::jsonb) WHERE $2::jsonb->'charterAssessment' IS NOT NULL AND $2::jsonb->'charterAssessment'<>'null'::jsonb ON CONFLICT (id) DO NOTHING`, [id, data]),
    sql.query(`INSERT INTO dark_factory_events(workspace_id,user_id,event_type,payload) SELECT $1::uuid,$3::uuid,'journey_step_changed',jsonb_build_object('step',coalesce(($2::jsonb->>'currentStep')::int,1)) WHERE (SELECT payload->>'step' FROM dark_factory_events WHERE workspace_id=$1::uuid AND event_type='journey_step_changed' ORDER BY created_at DESC LIMIT 1) IS DISTINCT FROM coalesce($2::jsonb->>'currentStep','1')`, [id, data, owner]),
    sql.query(`INSERT INTO advisor_workspace_snapshots(id,kind,snapshot) VALUES ($1::uuid,'factory',$2::jsonb) ON CONFLICT (id) DO UPDATE SET snapshot=EXCLUDED.snapshot,updated_at=now()`, [id, data]),
  ]);
}
