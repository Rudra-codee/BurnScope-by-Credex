export type ToolId =
  | "cursor"
  | "github_copilot"
  | "claude"
  | "chatgpt"
  | "anthropic_api"
  | "openai_api"
  | "gemini"
  | "windsurf";

export type UseCase = "coding" | "writing" | "data" | "research" | "mixed";

export type PlanId = string;

export interface ToolEntry {
  toolId: ToolId;
  planId: PlanId;
  monthlySpend: number;
  seats: number;
}

export interface FormState {
  tools: ToolEntry[];
  teamSize: number;
  useCase: UseCase;
}

export interface PlanInfo {
  planId: PlanId;
  label: string;
  pricePerSeat: number;
  minSeats?: number;
  maxSeats?: number;
  bestFor: string;
}

export interface ToolInfo {
  toolId: ToolId;
  name: string;
  category: "ide" | "chat" | "api" | "assistant";
  plans: PlanInfo[];
  officialPricingUrl: string;
}

export interface AuditFinding {
  toolId: ToolId;
  toolName: string;
  currentSpend: number;
  currentPlan: string;
  recommendation: "downgrade" | "switch" | "optimize" | "keep";
  recommendedAction: string;
  suggestedPlan?: PlanId;
  suggestedTool?: ToolId;
  monthlySavings: number;
  annualSavings: number;
  reasoning: string;
}

export interface AuditResult {
  id: string;
  createdAt: string;
  formState: FormState;
  findings: AuditFinding[];
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  aiSummary?: string;
  isOptimal: boolean;
}

export interface Lead {
  id: string;
  auditId: string;
  email: string;
  companyName?: string;
  role?: string;
  teamSize?: number;
  createdAt: string;
}
