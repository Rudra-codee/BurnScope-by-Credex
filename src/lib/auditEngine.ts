import { getPlanById, getToolById } from "./pricingData";
import type {
  AuditFinding,
  AuditResult,
  FormState,
  PlanInfo,
  ToolEntry,
  ToolId,
  ToolInfo,
  UseCase,
} from "./types";

type AuditResultDraft = Omit<AuditResult, "id" | "createdAt" | "aiSummary">;

export function calculateSavings(
  currentSpend: number,
  recommendedSpend: number,
): { monthly: number; annual: number } {
  const monthly = roundCurrency(currentSpend - recommendedSpend);

  return {
    monthly,
    annual: roundCurrency(monthly * 12),
  };
}

export function checkPlanFitBySeats(
  entry: ToolEntry,
  tool: ToolInfo,
): AuditFinding | null {
  const currentPlan = getPlan(entry);

  if (!currentPlan?.minSeats || entry.seats >= currentPlan.minSeats) {
    return null;
  }

  const suggestedPlan = getHighestPlanForSeatCount(
    tool,
    entry.seats,
    currentPlan.pricePerSeat,
  );

  if (!suggestedPlan) {
    return null;
  }

  const recommendedSpend = suggestedPlan.pricePerSeat * entry.seats;
  const savings = calculateSavings(entry.monthlySpend, recommendedSpend);

  return normalizeFinding({
    toolId: entry.toolId,
    toolName: tool.name,
    currentSpend: entry.monthlySpend,
    currentPlan: currentPlan.label,
    recommendation: "downgrade",
    recommendedAction: `Move ${tool.name} from ${currentPlan.label} to ${suggestedPlan.label}.`,
    suggestedPlan: suggestedPlan.planId,
    monthlySavings: savings.monthly,
    annualSavings: savings.annual,
    reasoning: `You're on ${currentPlan.label}, which requires ${currentPlan.minSeats} seats minimum. With ${entry.seats} seats, ${suggestedPlan.label} at $${formatMoney(suggestedPlan.pricePerSeat)}/seat saves you $${formatMoney(savings.monthly)}/month.`,
  });
}

export function checkSameVendorDowngrade(
  entry: ToolEntry,
  formState: FormState,
): AuditFinding | null {
  const tool = getToolById(entry.toolId);
  const currentPlan = getPlan(entry);

  if (!tool || !currentPlan) {
    return null;
  }

  const suggestedPlanId = getSameVendorSuggestedPlanId(entry, formState.useCase);

  if (!suggestedPlanId) {
    return null;
  }

  const suggestedPlan = getPlanById(entry.toolId, suggestedPlanId);

  if (!suggestedPlan) {
    return null;
  }

  const recommendedSpend = suggestedPlan.pricePerSeat * entry.seats;
  const savings = calculateSavings(entry.monthlySpend, recommendedSpend);

  return normalizeFinding({
    toolId: entry.toolId,
    toolName: tool.name,
    currentSpend: entry.monthlySpend,
    currentPlan: currentPlan.label,
    recommendation: "downgrade",
    recommendedAction: `Downgrade ${tool.name} from ${currentPlan.label} to ${suggestedPlan.label}.`,
    suggestedPlan: suggestedPlan.planId,
    monthlySavings: savings.monthly,
    annualSavings: savings.annual,
    reasoning: getSameVendorReasoning(
      entry,
      tool,
      currentPlan,
      suggestedPlan,
      formState.useCase,
      savings.monthly,
    ),
  });
}

export function checkCrossToolRedundancy(
  tools: ToolEntry[],
  useCase: UseCase,
): AuditFinding[] {
  const findings: AuditFinding[] = [];
  const chatgptPlus = findEntry(tools, "chatgpt", "plus");
  const claudePro = findEntry(tools, "claude", "pro");
  const copilotIndividual = findEntry(
    tools,
    "github_copilot",
    "individual",
  );
  const cursorPro = findEntry(tools, "cursor", "pro");
  const geminiAdvanced = findEntry(tools, "gemini", "gemini_advanced");

  if (chatgptPlus && claudePro) {
    const dropEntry =
      useCase === "research" || useCase === "coding" ? claudePro : chatgptPlus;
    const keepToolName = dropEntry.toolId === "claude" ? "ChatGPT Plus" : "Claude Pro";
    const dropTool = getToolById(dropEntry.toolId);
    const dropPlan = getPlan(dropEntry);

    if (dropTool && dropPlan) {
      const savings = calculateSavings(dropEntry.monthlySpend, 0);

      findings.push(
        normalizeFinding({
          toolId: dropEntry.toolId,
          toolName: dropTool.name,
          currentSpend: dropEntry.monthlySpend,
          currentPlan: dropPlan.label,
          recommendation: "switch",
          recommendedAction: `Drop ${dropTool.name} ${dropPlan.label} and keep only ${keepToolName}.`,
          suggestedTool: dropEntry.toolId === "claude" ? "chatgpt" : "claude",
          monthlySavings: savings.monthly,
          annualSavings: savings.annual,
          reasoning: `${dropTool.name} ${dropPlan.label} overlaps with ${keepToolName}. Dropping the redundant $${formatMoney(dropEntry.monthlySpend)}/month subscription saves $${formatMoney(savings.monthly)}/month for a ${useCase} workflow.`,
        }),
      );
    }
  }

  if (copilotIndividual && cursorPro) {
    const copilotTool = getToolById("github_copilot");
    const copilotPlan = getPlan(copilotIndividual);
    const cursorPlan = getPlan(cursorPro);

    if (copilotTool && copilotPlan && cursorPlan) {
      const recommendedSpend = 0;
      const savings = calculateSavings(
        copilotIndividual.monthlySpend,
        recommendedSpend,
      );

      findings.push(
        normalizeFinding({
          toolId: "github_copilot",
          toolName: copilotTool.name,
          currentSpend: copilotIndividual.monthlySpend,
          currentPlan: copilotPlan.label,
          recommendation: "switch",
          recommendedAction: "Drop GitHub Copilot Individual and keep Cursor Pro for coding.",
          suggestedTool: "cursor",
          monthlySavings: savings.monthly,
          annualSavings: savings.annual,
          reasoning: `GitHub Copilot Individual at $${formatMoney(copilotPlan.pricePerSeat)}/seat/month overlaps with Cursor Pro at $${formatMoney(cursorPlan.pricePerSeat)}/seat/month. Keeping Cursor Pro saves the Copilot cost of $${formatMoney(savings.monthly)}/month while preserving stronger IDE integration.`,
        }),
      );
    }
  }

  if (chatgptPlus && useCase === "coding") {
    const chatgptTool = getToolById("chatgpt");
    const chatgptPlan = getPlan(chatgptPlus);
    const cursorPlan = getPlanById("cursor", "pro");

    if (chatgptTool && chatgptPlan && cursorPlan) {
      const recommendedSpend = cursorPlan.pricePerSeat * chatgptPlus.seats;
      const savings = calculateSavings(chatgptPlus.monthlySpend, recommendedSpend);

      findings.push(
        normalizeFinding({
          toolId: "chatgpt",
          toolName: chatgptTool.name,
          currentSpend: chatgptPlus.monthlySpend,
          currentPlan: chatgptPlan.label,
          recommendation: "switch",
          recommendedAction: "Switch ChatGPT Plus coding seats to Cursor Pro.",
          suggestedTool: "cursor",
          suggestedPlan: "pro",
          monthlySavings: savings.monthly,
          annualSavings: savings.annual,
          reasoning: `ChatGPT Plus and Cursor Pro are both $${formatMoney(cursorPlan.pricePerSeat)}/seat/month, so this switch saves $${formatMoney(savings.monthly)}/month but gives a coding workflow better IDE integration.`,
        }),
      );
    }
  }

  if (geminiAdvanced && useCase === "coding") {
    const geminiTool = getToolById("gemini");
    const geminiPlan = getPlan(geminiAdvanced);
    const windsurfPlan = getPlanById("windsurf", "pro");

    if (geminiTool && geminiPlan && windsurfPlan) {
      const recommendedSpend = windsurfPlan.pricePerSeat * geminiAdvanced.seats;
      const savings = calculateSavings(geminiAdvanced.monthlySpend, recommendedSpend);

      findings.push(
        normalizeFinding({
          toolId: "gemini",
          toolName: geminiTool.name,
          currentSpend: geminiAdvanced.monthlySpend,
          currentPlan: geminiPlan.label,
          recommendation: "switch",
          recommendedAction: "Switch Gemini Advanced coding usage to Windsurf Pro or Cursor Pro.",
          suggestedTool: "windsurf",
          suggestedPlan: "pro",
          monthlySavings: savings.monthly,
          annualSavings: savings.annual,
          reasoning: `Gemini Advanced is $${formatMoney(geminiPlan.pricePerSeat)}/seat/month and Windsurf Pro is $${formatMoney(windsurfPlan.pricePerSeat)}/seat/month. Gemini Advanced is not optimized for coding workflows, so switching can save $${formatMoney(savings.monthly)}/month.`,
        }),
      );
    }
  }

  return findings;
}

export function checkApiSpend(entry: ToolEntry): AuditFinding | null {
  const tool = getToolById(entry.toolId);
  const currentPlan = getPlan(entry);

  if (!tool || !currentPlan) {
    return null;
  }

  if (
    entry.toolId === "claude" &&
    entry.planId === "pro" &&
    entry.monthlySpend > currentPlan.pricePerSeat * entry.seats
  ) {
    const listedSpend = currentPlan.pricePerSeat * entry.seats;
    const savings = calculateSavings(entry.monthlySpend, listedSpend);

    return normalizeFinding({
      toolId: entry.toolId,
      toolName: tool.name,
      currentSpend: entry.monthlySpend,
      currentPlan: currentPlan.label,
      recommendation: "optimize",
      recommendedAction: "Review Claude subscription spend against any API or overage charges.",
      suggestedPlan: currentPlan.planId,
      monthlySavings: savings.monthly,
      annualSavings: savings.annual,
      reasoning: `Claude Pro lists at $${formatMoney(currentPlan.pricePerSeat)}/seat/month, or $${formatMoney(listedSpend)}/month for ${entry.seats} seat(s). This entry is $${formatMoney(entry.monthlySpend)}/month, so review whether API usage or duplicate billing explains the $${formatMoney(savings.monthly)}/month gap.`,
    });
  }

  if (
    (entry.toolId === "anthropic_api" || entry.toolId === "openai_api") &&
    spendPerSeat(entry) > 200
  ) {
    const recommendedSpend = entry.monthlySpend * 0.6;
    const savings = calculateSavings(entry.monthlySpend, recommendedSpend);

    return normalizeFinding({
      toolId: entry.toolId,
      toolName: tool.name,
      currentSpend: entry.monthlySpend,
      currentPlan: currentPlan.label,
      recommendation: "optimize",
      recommendedAction: `Right-size ${tool.name} model selection and routing for non-critical tasks.`,
      suggestedPlan: currentPlan.planId,
      monthlySavings: savings.monthly,
      annualSavings: savings.annual,
      reasoning: `${tool.name} is running at $${formatMoney(spendPerSeat(entry))}/seat/month, above the $200/seat/month review threshold. A 40% model right-sizing estimate, such as using cheaper models for non-critical tasks, would save about $${formatMoney(savings.monthly)}/month.`,
    });
  }

  return null;
}

export function runAudit(formState: FormState): AuditResultDraft {
  const crossToolFindings = checkCrossToolRedundancy(
    formState.tools,
    formState.useCase,
  );
  const findings = formState.tools.map((entry) => {
    const tool = getToolById(entry.toolId);

    if (!tool) {
      return createUnknownToolFinding(entry);
    }

    return (
      checkPlanFitBySeats(entry, tool) ??
      checkOverpayingForPlanTier(entry, tool) ??
      checkSameVendorDowngrade(entry, formState) ??
      findCrossToolFinding(crossToolFindings, entry) ??
      checkApiSpend(entry) ??
      createKeepFinding(entry, tool)
    );
  });
  const totalMonthlySavings = roundCurrency(
    findings.reduce((total, finding) => total + finding.monthlySavings, 0),
  );

  return {
    formState,
    findings,
    totalMonthlySavings,
    totalAnnualSavings: roundCurrency(totalMonthlySavings * 12),
    isOptimal: totalMonthlySavings < 100,
  };
}

function checkOverpayingForPlanTier(
  entry: ToolEntry,
  tool: ToolInfo,
): AuditFinding | null {
  const currentPlan = getPlan(entry);

  if (!currentPlan || currentPlan.pricePerSeat <= 0) {
    return null;
  }

  const listedMonthlySpend = currentPlan.pricePerSeat * entry.seats;

  if (entry.monthlySpend <= listedMonthlySpend * 1.1) {
    return null;
  }

  const savings = calculateSavings(entry.monthlySpend, listedMonthlySpend);

  return normalizeFinding({
    toolId: entry.toolId,
    toolName: tool.name,
    currentSpend: entry.monthlySpend,
    currentPlan: currentPlan.label,
    recommendation: "optimize",
    recommendedAction: `Reconcile ${tool.name} billing against the listed ${currentPlan.label} price.`,
    suggestedPlan: currentPlan.planId,
    monthlySavings: savings.monthly,
    annualSavings: savings.annual,
    reasoning: `${tool.name} ${currentPlan.label} lists at $${formatMoney(currentPlan.pricePerSeat)}/seat/month, or $${formatMoney(listedMonthlySpend)}/month for ${entry.seats} seat(s). Your entered spend is $${formatMoney(entry.monthlySpend)}/month, more than 10% higher, so the discrepancy is $${formatMoney(savings.monthly)}/month.`,
  });
}

function getSameVendorSuggestedPlanId(
  entry: ToolEntry,
  useCase: UseCase,
): string | null {
  if (entry.toolId === "claude" && entry.planId === "team" && entry.seats < 5) {
    return "pro";
  }

  if (
    entry.toolId === "claude" &&
    entry.planId === "max" &&
    useCase !== "coding" &&
    useCase !== "research"
  ) {
    return "pro";
  }

  if (entry.toolId === "chatgpt" && entry.planId === "team" && entry.seats < 3) {
    return "plus";
  }

  if (
    entry.toolId === "github_copilot" &&
    entry.planId === "enterprise" &&
    entry.seats < 10
  ) {
    return "business";
  }

  if (
    entry.toolId === "github_copilot" &&
    entry.planId === "business" &&
    entry.seats < 3 &&
    (useCase === "writing" || useCase === "data")
  ) {
    return "individual";
  }

  if (entry.toolId === "cursor" && entry.planId === "business" && entry.seats < 5) {
    return "pro";
  }

  return null;
}

function getSameVendorReasoning(
  entry: ToolEntry,
  tool: ToolInfo,
  currentPlan: PlanInfo,
  suggestedPlan: PlanInfo,
  useCase: UseCase,
  monthlySavings: number,
): string {
  const priceDelta = currentPlan.pricePerSeat - suggestedPlan.pricePerSeat;

  if (entry.toolId === "claude" && entry.planId === "max") {
    return `${tool.name} ${currentPlan.label} is $${formatMoney(currentPlan.pricePerSeat)}/seat/month, while ${suggestedPlan.label} is $${formatMoney(suggestedPlan.pricePerSeat)}/seat/month. For ${useCase} work, Max is overkill, so moving ${entry.seats} seat(s) saves $${formatMoney(monthlySavings)}/month.`;
  }

  if (entry.toolId === "github_copilot" && entry.planId === "enterprise") {
    return `${tool.name} ${currentPlan.label} is $${formatMoney(currentPlan.pricePerSeat)}/seat/month, while ${suggestedPlan.label} is $${formatMoney(suggestedPlan.pricePerSeat)}/seat/month. Under 10 developers, Enterprise features are rarely needed, so the $${formatMoney(priceDelta)}/seat difference saves $${formatMoney(monthlySavings)}/month.`;
  }

  if (entry.toolId === "github_copilot" && entry.planId === "business") {
    return `${tool.name} ${currentPlan.label} is $${formatMoney(currentPlan.pricePerSeat)}/seat/month, while ${suggestedPlan.label} is $${formatMoney(suggestedPlan.pricePerSeat)}/seat/month. With ${entry.seats} seat(s) and a ${useCase} use case, team features are likely wasted, saving $${formatMoney(monthlySavings)}/month.`;
  }

  return `${tool.name} ${currentPlan.label} is $${formatMoney(currentPlan.pricePerSeat)}/seat/month, while ${suggestedPlan.label} is $${formatMoney(suggestedPlan.pricePerSeat)}/seat/month. With ${entry.seats} seat(s), the $${formatMoney(priceDelta)}/seat difference saves $${formatMoney(monthlySavings)}/month.`;
}

function getHighestPlanForSeatCount(
  tool: ToolInfo,
  seats: number,
  currentPricePerSeat: number,
): PlanInfo | undefined {
  return [...tool.plans]
    .filter((plan) => {
      const aboveMinimum = !plan.minSeats || seats >= plan.minSeats;
      const belowMaximum = !plan.maxSeats || seats <= plan.maxSeats;
      const isCheaper = plan.pricePerSeat < currentPricePerSeat;

      return aboveMinimum && belowMaximum && isCheaper;
    })
    .sort((a, b) => b.pricePerSeat - a.pricePerSeat)[0];
}

function createKeepFinding(entry: ToolEntry, tool: ToolInfo): AuditFinding {
  const currentPlan = getPlan(entry);
  const currentPlanLabel = currentPlan?.label ?? entry.planId;

  return {
    toolId: entry.toolId,
    toolName: tool.name,
    currentSpend: entry.monthlySpend,
    currentPlan: currentPlanLabel,
    recommendation: "keep",
    recommendedAction: `Your ${tool.name} setup looks right-sized for your team.`,
    monthlySavings: 0,
    annualSavings: 0,
    reasoning: `${tool.name} ${currentPlanLabel} at $${formatMoney(entry.monthlySpend)}/month has $0/month identified savings because plan and seat count match your team size and use case.`,
  };
}

function createUnknownToolFinding(entry: ToolEntry): AuditFinding {
  return {
    toolId: entry.toolId,
    toolName: entry.toolId,
    currentSpend: entry.monthlySpend,
    currentPlan: entry.planId,
    recommendation: "keep",
    recommendedAction: `Your ${entry.toolId} setup could not be matched to pricing data.`,
    monthlySavings: 0,
    annualSavings: 0,
    reasoning: `${entry.toolId} has $${formatMoney(entry.monthlySpend)}/month entered spend, but no pricing record was found, so BurnScope assigns $0/month savings instead of manufacturing savings.`,
  };
}

function normalizeFinding(finding: AuditFinding): AuditFinding {
  if (finding.monthlySavings >= 0) {
    return {
      ...finding,
      monthlySavings: roundCurrency(finding.monthlySavings),
      annualSavings: roundCurrency(finding.monthlySavings * 12),
    };
  }

  return {
    ...finding,
    recommendation: "keep",
    recommendedAction: `Your ${finding.toolName} setup looks right-sized for your team.`,
    suggestedPlan: undefined,
    suggestedTool: undefined,
    monthlySavings: 0,
    annualSavings: 0,
    reasoning: `${finding.toolName} would not save money because the recommendation costs more than the current $${formatMoney(finding.currentSpend)}/month setup, so BurnScope records $0/month savings.`,
  };
}

function findCrossToolFinding(
  findings: AuditFinding[],
  entry: ToolEntry,
): AuditFinding | null {
  return (
    findings.find(
      (finding) =>
        finding.toolId === entry.toolId && finding.currentPlan === getPlan(entry)?.label,
    ) ?? null
  );
}

function findEntry(
  tools: ToolEntry[],
  toolId: ToolId,
  planId: string,
): ToolEntry | undefined {
  return tools.find((entry) => entry.toolId === toolId && entry.planId === planId);
}

function getPlan(entry: ToolEntry): PlanInfo | undefined {
  return getPlanById(entry.toolId, entry.planId);
}

function spendPerSeat(entry: ToolEntry): number {
  return entry.seats > 0 ? entry.monthlySpend / entry.seats : entry.monthlySpend;
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

function formatMoney(value: number): string {
  return Number.isInteger(value) ? value.toString() : value.toFixed(2);
}
