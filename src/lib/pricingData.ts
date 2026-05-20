import type { PlanInfo, ToolId, ToolInfo } from "./types";

export const TOOLS: ToolInfo[] = [
  {
    toolId: "cursor",
    name: "Cursor",
    category: "ide",
    officialPricingUrl: "https://cursor.com/pricing",
    plans: [
      {
        planId: "hobby",
        label: "Hobby",
        pricePerSeat: 0,
        bestFor: "Individual founders exploring AI-assisted coding at no monthly seat cost.",
      },
      {
        planId: "pro",
        label: "Pro",
        pricePerSeat: 20,
        bestFor: "Active developers who need higher limits for daily AI coding work.",
      },
      {
        planId: "business",
        label: "Business",
        pricePerSeat: 40,
        bestFor: "Teams that need admin controls, centralized billing, and business features.",
      },
    ],
  },
  {
    toolId: "github_copilot",
    name: "GitHub Copilot",
    category: "assistant",
    officialPricingUrl: "https://github.com/features/copilot/plans",
    plans: [
      {
        planId: "individual",
        label: "Individual",
        pricePerSeat: 10,
        bestFor: "Solo builders who want code completion and chat without team administration.",
      },
      {
        planId: "business",
        label: "Business",
        pricePerSeat: 19,
        bestFor: "Startup engineering teams that need organization-level policy controls.",
      },
      {
        planId: "enterprise",
        label: "Enterprise",
        pricePerSeat: 39,
        bestFor: "Larger teams that need enterprise security, customization, and governance.",
      },
    ],
  },
  {
    toolId: "claude",
    name: "Claude",
    category: "chat",
    officialPricingUrl: "https://www.anthropic.com/pricing",
    plans: [
      {
        planId: "free",
        label: "Free",
        pricePerSeat: 0,
        bestFor: "Light personal usage and evaluation before paying for Claude seats.",
      },
      {
        planId: "pro",
        label: "Pro",
        pricePerSeat: 20,
        bestFor: "Individual power users who need expanded Claude access for writing and research.",
      },
      {
        planId: "max",
        label: "Max",
        pricePerSeat: 100,
        bestFor: "Heavy individual users who need substantially higher usage limits.",
      },
      {
        planId: "team",
        label: "Team",
        pricePerSeat: 30,
        minSeats: 5,
        bestFor: "Teams with at least five users who need shared workspace and collaboration features.",
      },
      {
        planId: "enterprise",
        label: "Enterprise",
        pricePerSeat: 60,
        bestFor: "Estimated custom enterprise pricing for larger companies needing advanced controls.",
      },
    ],
  },
  {
    toolId: "chatgpt",
    name: "ChatGPT",
    category: "chat",
    officialPricingUrl: "https://openai.com/chatgpt/pricing/",
    plans: [
      {
        planId: "free",
        label: "Free",
        pricePerSeat: 0,
        bestFor: "Light usage and basic access before committing to paid ChatGPT seats.",
      },
      {
        planId: "plus",
        label: "Plus",
        pricePerSeat: 20,
        bestFor: "Individual founders and operators who need higher limits and newer models.",
      },
      {
        planId: "team",
        label: "Team",
        pricePerSeat: 30,
        minSeats: 2,
        bestFor: "Small teams that need shared workspaces, admin features, and higher limits.",
      },
      {
        planId: "enterprise",
        label: "Enterprise",
        pricePerSeat: 60,
        bestFor: "Estimated custom enterprise pricing for organizations needing advanced security and controls.",
      },
    ],
  },
  {
    toolId: "anthropic_api",
    name: "Anthropic API",
    category: "api",
    officialPricingUrl: "https://www.anthropic.com/pricing#api",
    plans: [
      {
        planId: "direct",
        label: "Direct",
        pricePerSeat: 0,
        bestFor: "Pay-as-you-go API usage with no base seat fee; actual spend varies by token usage.",
      },
    ],
  },
  {
    toolId: "openai_api",
    name: "OpenAI API",
    category: "api",
    officialPricingUrl: "https://openai.com/api/pricing/",
    plans: [
      {
        planId: "direct",
        label: "Direct",
        pricePerSeat: 0,
        bestFor: "Pay-as-you-go API usage with no base seat fee; actual spend varies by token usage.",
      },
    ],
  },
  {
    toolId: "gemini",
    name: "Gemini",
    category: "chat",
    officialPricingUrl: "https://ai.google.dev/pricing",
    plans: [
      {
        planId: "gemini_1_5_pro_free_tier",
        label: "Gemini 1.5 Pro free tier",
        pricePerSeat: 0,
        bestFor: "Founders testing Gemini 1.5 Pro within the free tier before paid usage.",
      },
      {
        planId: "gemini_advanced",
        label: "Gemini Advanced",
        pricePerSeat: 19.99,
        bestFor: "Individual users who want Gemini through Google One AI Premium.",
      },
      {
        planId: "api",
        label: "API",
        pricePerSeat: 0,
        bestFor: "Pay-as-you-go Gemini API usage where actual spend varies by model and usage.",
      },
    ],
  },
  {
    toolId: "windsurf",
    name: "Windsurf",
    category: "ide",
    officialPricingUrl: "https://windsurf.com/pricing",
    plans: [
      {
        planId: "free",
        label: "Free",
        pricePerSeat: 0,
        bestFor: "Individual developers trying Windsurf without a monthly seat cost.",
      },
      {
        planId: "pro",
        label: "Pro",
        pricePerSeat: 15,
        bestFor: "Regular developers who need paid coding-agent capacity at a lower per-seat price.",
      },
      {
        planId: "teams",
        label: "Teams",
        pricePerSeat: 35,
        bestFor: "Engineering teams that need centralized collaboration and team management.",
      },
    ],
  },
];

export function getToolById(toolId: ToolId): ToolInfo | undefined {
  return TOOLS.find((tool) => tool.toolId === toolId);
}

export function getPlanById(
  toolId: ToolId,
  planId: string,
): PlanInfo | undefined {
  return getToolById(toolId)?.plans.find((plan) => plan.planId === planId);
}
