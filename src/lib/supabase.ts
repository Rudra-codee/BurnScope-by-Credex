import { createClient } from "@supabase/supabase-js";
import type { AuditResult, Lead } from "./types";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export async function saveAudit(
  audit: AuditResult,
): Promise<{ error: any }> {
  const { error } = await supabaseAdmin.from("audits").insert({
    id: audit.id,
    created_at: audit.createdAt,
    form_state: audit.formState,
    findings: audit.findings,
    total_monthly_savings: audit.totalMonthlySavings,
    total_annual_savings: audit.totalAnnualSavings,
    ai_summary: audit.aiSummary ?? null,
    is_optimal: audit.isOptimal,
  });

  return { error };
}

export async function getAudit(id: string): Promise<AuditResult | null> {
  const { data, error } = await supabaseAdmin
    .from("audits")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) {
    return null;
  }

  return {
    id: data.id,
    createdAt: data.created_at,
    formState: data.form_state,
    findings: data.findings,
    totalMonthlySavings: data.total_monthly_savings,
    totalAnnualSavings: data.total_annual_savings,
    aiSummary: data.ai_summary,
    isOptimal: data.is_optimal,
  };
}

export async function saveLead(lead: Lead): Promise<{ error: any }> {
  const { error } = await supabaseAdmin.from("leads").insert({
    id: lead.id,
    audit_id: lead.auditId,
    email: lead.email,
    company_name: lead.companyName ?? null,
    role: lead.role ?? null,
    team_size: lead.teamSize ?? null,
    created_at: lead.createdAt,
  });

  return { error };
}
