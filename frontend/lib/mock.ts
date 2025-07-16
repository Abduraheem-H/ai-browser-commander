/**
 * lib/mock.ts — rich fallback demo data + a client-side execution simulator.
 *
 * Every hook in this app falls back to this data when the backend is offline so
 * the UI always renders something impressive. The shapes here mirror the backend
 * seed data (6 agents, 8 templates, 7 demo tasks) and the dashboard screenshot.
 *
 * `simulateExecution` drives the SAME `WSMessage` event sequence the backend
 * websocket emits, on a timer, so the Live Task page works with no server.
 */

import type {
  ActivityPoint,
  Agent,
  DashboardStats,
  SystemStatusItem,
  Task,
  TaskResult,
  TaskStep,
  Template,
  User,
  WSMessage,
} from "@/types";

/* ------------------------------------------------------------------ */
/* Time helpers (stable, relative to "now")                            */
/* ------------------------------------------------------------------ */

const NOW = Date.now();
const minutesAgo = (m: number) => new Date(NOW - m * 60_000).toISOString();
const hoursAgo = (h: number) => new Date(NOW - h * 3_600_000).toISOString();
const daysAgo = (d: number) => new Date(NOW - d * 86_400_000).toISOString();

/* ------------------------------------------------------------------ */
/* Demo user                                                           */
/* ------------------------------------------------------------------ */

export const mockUser: User = {
  id: "00000000-0000-4000-8000-000000000001",
  email: "demo@aibrowser.dev",
  full_name: "Abebe Dev",
  plan: "Pro Plan",
  avatar_url: null,
  is_active: true,
  browser_provider: "demo",
  theme: "dark",
  notify_email: true,
  created_at: daysAgo(120),
};

/* ------------------------------------------------------------------ */
/* Agents (6, matching seed)                                           */
/* ------------------------------------------------------------------ */

export const mockAgents: Agent[] = [
  {
    id: "10000000-0000-4000-8000-000000000001",
    slug: "browser",
    name: "Browser Agent",
    description:
      "A general-purpose autonomous browser agent that can navigate sites, click, type, scroll, and extract data exactly like a human would.",
    icon: "globe",
    category: "General",
    capabilities: [
      "Navigate any website",
      "Click & type interactions",
      "Multi-tab browsing",
      "Cookie & session handling",
      "Screenshot capture",
      "Structured data extraction",
    ],
    status: "active",
    tasks_completed: 1248,
    success_rate: 97.2,
    avg_runtime: "42s",
    health: "Healthy",
    created_at: daysAgo(90),
  },
  {
    id: "10000000-0000-4000-8000-000000000002",
    slug: "research",
    name: "Research Agent",
    description:
      "Deep research specialist that searches across multiple sources, reads pages, and synthesizes concise summaries with citations.",
    icon: "search",
    category: "Research",
    capabilities: [
      "Multi-source web search",
      "Long-form reading",
      "Summarization",
      "Citation tracking",
      "Topic clustering",
    ],
    status: "active",
    tasks_completed: 896,
    success_rate: 95.1,
    avg_runtime: "1m 18s",
    health: "Healthy",
    created_at: daysAgo(85),
  },
  {
    id: "10000000-0000-4000-8000-000000000003",
    slug: "extraction",
    name: "Data Extraction Agent",
    description:
      "Precision scraper that turns messy web pages into clean structured tables, ready for CSV, Excel, or Google Sheets export.",
    icon: "file-text",
    category: "Data",
    capabilities: [
      "Table extraction",
      "Pagination handling",
      "Schema inference",
      "Deduplication",
      "Export to CSV / Excel",
    ],
    status: "active",
    tasks_completed: 729,
    success_rate: 98.3,
    avg_runtime: "55s",
    health: "Healthy",
    created_at: daysAgo(80),
  },
  {
    id: "10000000-0000-4000-8000-000000000004",
    slug: "form_filler",
    name: "Form Filler Agent",
    description:
      "Automates tedious form submissions — applications, sign-ups, checkouts — using your saved profile and smart field detection.",
    icon: "clipboard-pen",
    category: "Productivity",
    capabilities: [
      "Smart field detection",
      "Profile autofill",
      "File uploads",
      "CAPTCHA awareness",
      "Multi-step wizards",
    ],
    status: "active",
    tasks_completed: 602,
    success_rate: 94.4,
    avg_runtime: "38s",
    health: "Healthy",
    created_at: daysAgo(70),
  },
  {
    id: "10000000-0000-4000-8000-000000000005",
    slug: "monitoring",
    name: "Monitoring Agent",
    description:
      "Keeps an eye on pages, prices, and competitors around the clock, alerting you the moment something meaningful changes.",
    icon: "activity",
    category: "Monitoring",
    capabilities: [
      "Change detection",
      "Price tracking",
      "Scheduled checks",
      "Diff snapshots",
      "Alert notifications",
    ],
    status: "active",
    tasks_completed: 415,
    success_rate: 96.0,
    avg_runtime: "27s",
    health: "Healthy",
    created_at: daysAgo(60),
  },
  {
    id: "10000000-0000-4000-8000-000000000006",
    slug: "scheduler",
    name: "Scheduler Agent",
    description:
      "Orchestrates recurring automations, cron jobs, and webhook triggers so your fleet of agents runs exactly on time.",
    icon: "calendar",
    category: "Automation",
    capabilities: [
      "Cron scheduling",
      "Recurring runs",
      "Webhook triggers",
      "Queue management",
      "Retry & backoff",
    ],
    status: "idle",
    tasks_completed: 231,
    success_rate: 93.2,
    avg_runtime: "12s",
    health: "Idle",
    created_at: daysAgo(50),
  },
];

/* ------------------------------------------------------------------ */
/* Templates (8, matching seed)                                        */
/* ------------------------------------------------------------------ */

export const mockTemplates: Template[] = [
  {
    id: "20000000-0000-4000-8000-000000000001",
    slug: "job-application-tracker",
    title: "Job Application Tracker",
    category: "Jobs",
    description:
      "Search job boards for roles matching your criteria, collect listings, and track which ones support Easy Apply.",
    estimated_time: "~15 min",
    difficulty: "easy",
    icon: "briefcase",
    tags: ["Jobs", "Tracking", "Easy Apply", "LinkedIn"],
    required_inputs: [
      { name: "role", label: "Job Role", type: "text", placeholder: "React Developer" },
      { name: "location", label: "Location", type: "text", placeholder: "Germany (Remote)" },
      { name: "target_url", label: "Job Board URL", type: "url", placeholder: "https://www.linkedin.com/jobs" },
    ],
    default_prompt:
      "Search for React Developer jobs in Germany. Collect the job title, company, location, salary, and whether Easy Apply is available for the top 20 listings.",
    default_target_url: "https://www.linkedin.com/jobs",
    steps_preview: [
      "Open the job board",
      "Search the role & location",
      "Extract the top listings",
      "Flag Easy Apply roles",
    ],
    popular: true,
    uses: 4821,
    success_rate: 96.5,
    created_at: daysAgo(75),
  },
  {
    id: "20000000-0000-4000-8000-000000000002",
    slug: "product-price-monitor",
    title: "Product Price Monitor",
    category: "E-commerce",
    description:
      "Track the price and stock status of products across multiple stores and get notified when prices drop.",
    estimated_time: "~10 min",
    difficulty: "medium",
    icon: "shopping-cart",
    tags: ["E-commerce", "Price", "Monitoring", "Alerts"],
    required_inputs: [
      { name: "product", label: "Product Name", type: "text", placeholder: "iPhone 15 Pro Max" },
      { name: "target_url", label: "Store URL", type: "url", placeholder: "https://www.amazon.com" },
    ],
    default_prompt:
      "Track the price and stock availability of the iPhone 15 Pro Max across the provided stores and report any changes.",
    default_target_url: "https://www.amazon.com",
    steps_preview: [
      "Open each store",
      "Locate the product",
      "Read price & stock",
      "Compare & report",
    ],
    popular: true,
    uses: 3290,
    success_rate: 94.8,
    created_at: daysAgo(70),
  },
  {
    id: "20000000-0000-4000-8000-000000000003",
    slug: "lead-generation-scraper",
    title: "Lead Generation Scraper",
    category: "Lead Gen",
    description:
      "Find companies and contacts matching your ICP and collect their names, emails, and sources into a clean list.",
    estimated_time: "~20 min",
    difficulty: "medium",
    icon: "users",
    tags: ["Lead Gen", "Sales", "Contacts", "Outreach"],
    required_inputs: [
      { name: "industry", label: "Industry", type: "text", placeholder: "SaaS Startups" },
      { name: "target_url", label: "Directory URL", type: "url", placeholder: "https://www.crunchbase.com" },
    ],
    default_prompt:
      "Find SaaS startup founders and collect their name, company, email, and source for outreach.",
    default_target_url: "https://www.crunchbase.com",
    steps_preview: [
      "Open the directory",
      "Filter by ICP",
      "Extract contacts",
      "Enrich & dedupe",
    ],
    popular: false,
    uses: 2104,
    success_rate: 91.3,
    created_at: daysAgo(65),
  },
  {
    id: "20000000-0000-4000-8000-000000000004",
    slug: "research-summarizer",
    title: "Research Summarizer",
    category: "Research",
    description:
      "Search multiple sources on a topic, read the most relevant pages, and produce a concise cited summary.",
    estimated_time: "~12 min",
    difficulty: "easy",
    icon: "book-open",
    tags: ["Research", "Summary", "Citations", "Knowledge"],
    required_inputs: [
      { name: "topic", label: "Research Topic", type: "text", placeholder: "Latest AI agent frameworks" },
    ],
    default_prompt:
      "Research the latest AI agent frameworks, read the top sources, and summarize the key findings with citations.",
    default_target_url: "https://www.google.com/search",
    steps_preview: [
      "Search the topic",
      "Read top sources",
      "Cluster findings",
      "Write summary",
    ],
    popular: false,
    uses: 1876,
    success_rate: 95.7,
    created_at: daysAgo(60),
  },
  {
    id: "20000000-0000-4000-8000-000000000005",
    slug: "form-auto-filler",
    title: "Form Auto Filler",
    category: "Productivity",
    description:
      "Automatically fill and submit web forms using your saved profile and smart field detection.",
    estimated_time: "~8 min",
    difficulty: "easy",
    icon: "clipboard-pen",
    tags: ["Productivity", "Forms", "Autofill", "Automation"],
    required_inputs: [
      { name: "target_url", label: "Form URL", type: "url", placeholder: "https://example.com/apply" },
    ],
    default_prompt:
      "Fill out the application form on the target page using my saved profile information and submit it.",
    default_target_url: "https://example.com/apply",
    steps_preview: [
      "Open the form",
      "Detect fields",
      "Autofill profile",
      "Submit & confirm",
    ],
    popular: false,
    uses: 1432,
    success_rate: 93.9,
    created_at: daysAgo(55),
  },
  {
    id: "20000000-0000-4000-8000-000000000006",
    slug: "competitor-watcher",
    title: "Competitor Watcher",
    category: "Monitoring",
    description:
      "Monitor competitor websites for pricing, product, and messaging changes and report the diffs.",
    estimated_time: "~18 min",
    difficulty: "medium",
    icon: "radar",
    tags: ["Monitoring", "Competitors", "Diffs", "Alerts"],
    required_inputs: [
      { name: "competitor", label: "Competitor Name", type: "text", placeholder: "Acme Inc" },
      { name: "target_url", label: "Competitor URL", type: "url", placeholder: "https://competitor.com/pricing" },
    ],
    default_prompt:
      "Monitor the competitor's pricing page for changes in plans, prices, and feature lists, and report the differences.",
    default_target_url: "https://competitor.com/pricing",
    steps_preview: [
      "Snapshot the page",
      "Detect changes",
      "Diff vs baseline",
      "Report changes",
    ],
    popular: false,
    uses: 987,
    success_rate: 92.6,
    created_at: daysAgo(45),
  },
  {
    id: "20000000-0000-4000-8000-000000000007",
    slug: "email-extraction-bot",
    title: "Email Extraction Bot",
    category: "Data",
    description:
      "Crawl a site or directory and extract publicly listed email addresses with their source pages.",
    estimated_time: "~8 min",
    difficulty: "easy",
    icon: "mail",
    tags: ["Data", "Emails", "Scraping", "Contacts"],
    required_inputs: [
      { name: "target_url", label: "Website URL", type: "url", placeholder: "https://example.com/team" },
    ],
    default_prompt:
      "Crawl the target website and extract all publicly available email addresses along with the page they were found on.",
    default_target_url: "https://example.com/team",
    steps_preview: [
      "Open the site",
      "Crawl pages",
      "Detect emails",
      "Export list",
    ],
    popular: false,
    uses: 1654,
    success_rate: 90.4,
    created_at: daysAgo(40),
  },
  {
    id: "20000000-0000-4000-8000-000000000008",
    slug: "website-qa-tester",
    title: "Website QA Tester",
    category: "DevOps",
    description:
      "Run automated QA flows against a website — broken links, console errors, form validation, and visual checks.",
    estimated_time: "~18 min",
    difficulty: "hard",
    icon: "shield-check",
    tags: ["DevOps", "QA", "Testing", "Monitoring"],
    required_inputs: [
      { name: "target_url", label: "Site URL", type: "url", placeholder: "https://staging.example.com" },
    ],
    default_prompt:
      "Run a QA pass on the target website: check for broken links, console errors, and form validation issues, then report findings.",
    default_target_url: "https://staging.example.com",
    steps_preview: [
      "Crawl pages",
      "Check links",
      "Test forms",
      "Report issues",
    ],
    popular: false,
    uses: 743,
    success_rate: 88.9,
    created_at: daysAgo(35),
  },
];

/* ------------------------------------------------------------------ */
/* Tasks (7, matching seed)                                            */
/* ------------------------------------------------------------------ */

export const mockTasks: Task[] = [
  {
    id: "30000000-0000-4000-8000-000000000001",
    user_id: mockUser.id,
    title: "Apply to React Developer jobs in Germany",
    prompt:
      "Search LinkedIn for React Developer jobs in Germany. Collect the job title, company, location, salary, and Easy Apply status for the top listings.",
    target_url: "https://www.linkedin.com/jobs",
    status: "running",
    progress: 62,
    agent_type: "browser",
    priority: "high",
    max_steps: 25,
    output_format: "json",
    error_message: null,
    created_at: minutesAgo(6),
    started_at: minutesAgo(6),
    completed_at: null,
    step_count: 8,
    has_result: false,
  },
  {
    id: "30000000-0000-4000-8000-000000000002",
    user_id: mockUser.id,
    title: "Monitor Shopify store performance",
    prompt:
      "Open the Shopify admin and collect today's sales, sessions, conversion rate, and top products.",
    target_url: "https://admin.shopify.com",
    status: "completed",
    progress: 100,
    agent_type: "monitoring",
    priority: "medium",
    max_steps: 20,
    output_format: "json",
    error_message: null,
    created_at: hoursAgo(3),
    started_at: hoursAgo(3),
    completed_at: hoursAgo(3),
    step_count: 7,
    has_result: true,
  },
  {
    id: "30000000-0000-4000-8000-000000000003",
    user_id: mockUser.id,
    title: "Track product prices on Amazon",
    prompt:
      "Track the price and stock status of the iPhone 15 Pro Max and a few accessories on Amazon.",
    target_url: "https://www.amazon.com",
    status: "completed",
    progress: 100,
    agent_type: "monitoring",
    priority: "medium",
    max_steps: 18,
    output_format: "csv",
    error_message: null,
    created_at: hoursAgo(5),
    started_at: hoursAgo(5),
    completed_at: hoursAgo(5),
    step_count: 7,
    has_result: true,
  },
  {
    id: "30000000-0000-4000-8000-000000000004",
    user_id: mockUser.id,
    title: "Extract Google search results",
    prompt:
      "Search Google for 'best AI browser automation tools 2026' and extract the top 10 organic results.",
    target_url: "https://www.google.com/search",
    status: "completed",
    progress: 100,
    agent_type: "extraction",
    priority: "low",
    max_steps: 15,
    output_format: "json",
    error_message: null,
    created_at: hoursAgo(8),
    started_at: hoursAgo(8),
    completed_at: hoursAgo(8),
    step_count: 6,
    has_result: true,
  },
  {
    id: "30000000-0000-4000-8000-000000000005",
    user_id: mockUser.id,
    title: "Download YouTube channel transcripts",
    prompt:
      "Open the target YouTube channel, list the latest videos, and download their transcripts.",
    target_url: "https://www.youtube.com",
    status: "failed",
    progress: 45,
    agent_type: "extraction",
    priority: "medium",
    max_steps: 25,
    output_format: "json",
    error_message:
      "Transcript download blocked: the channel restricts automated access and rate-limited the agent after 3 videos.",
    created_at: hoursAgo(12),
    started_at: hoursAgo(12),
    completed_at: hoursAgo(12),
    step_count: 5,
    has_result: false,
  },
  {
    id: "30000000-0000-4000-8000-000000000006",
    user_id: mockUser.id,
    title: "Compare iPhone 15 Pro Max prices across 3 stores",
    prompt:
      "Compare the iPhone 15 Pro Max price across Amazon, Best Buy, and Apple, and report the cheapest option.",
    target_url: "https://www.google.com/shopping",
    status: "completed",
    progress: 100,
    agent_type: "browser",
    priority: "high",
    max_steps: 20,
    output_format: "json",
    error_message: null,
    created_at: daysAgo(1),
    started_at: daysAgo(1),
    completed_at: daysAgo(1),
    step_count: 8,
    has_result: true,
  },
  {
    id: "30000000-0000-4000-8000-000000000007",
    user_id: mockUser.id,
    title: "Summarize latest AI tools from Product Hunt",
    prompt:
      "Open Product Hunt, find the top AI tools launched this week, and summarize what each one does.",
    target_url: "https://www.producthunt.com",
    status: "completed",
    progress: 100,
    agent_type: "research",
    priority: "low",
    max_steps: 18,
    output_format: "json",
    error_message: null,
    created_at: daysAgo(2),
    started_at: daysAgo(2),
    completed_at: daysAgo(2),
    step_count: 7,
    has_result: true,
  },
];

/* ------------------------------------------------------------------ */
/* Demo execution pipeline (shared by steps + simulator)               */
/* ------------------------------------------------------------------ */

interface PipelineStep {
  title: string;
  description: string;
  reasoning: string;
}

/** Ordered demo pipeline — mirrors backend task_executor steps exactly. */
export const DEMO_PIPELINE: PipelineStep[] = [
  {
    title: "Planning",
    description: "Analyzing task requirements",
    reasoning:
      "Breaking the goal into concrete browser actions and deciding which agent capabilities to use.",
  },
  {
    title: "Opening Browser",
    description: "Launching browser and navigating",
    reasoning: "Spinning up a fresh Chromium session with a clean profile and stealth settings.",
  },
  {
    title: "Navigating",
    description: "Loading target page",
    reasoning: "Navigating to the target URL and waiting for the page to settle.",
  },
  {
    title: "Searching",
    description: "Searching for matching results",
    reasoning: "Entering the query and applying filters that match the task criteria.",
  },
  {
    title: "Extracting Data",
    description: "Extracting structured data",
    reasoning: "Reading the DOM, inferring the result schema, and pulling each row into a table.",
  },
  {
    title: "Validating",
    description: "Validating extracted data",
    reasoning: "Checking for missing fields, deduplicating rows, and verifying the values look right.",
  },
  {
    title: "Saving Results",
    description: "Persisting to database",
    reasoning: "Writing the structured result set so it can be exported to CSV, Excel, or Sheets.",
  },
  {
    title: "Completed",
    description: "Task finished successfully",
    reasoning: "All steps complete — results are ready to review and export.",
  },
];

/** Deterministic per-step delay (seconds), matching the backend cadence. */
function stepDelaySeconds(index: number): number {
  return 1.0 + (index % 4) * 0.2;
}

/* ------------------------------------------------------------------ */
/* Mock result rows by agent type / prompt                             */
/* ------------------------------------------------------------------ */

interface ResultSet {
  columns: string[];
  rows: Record<string, unknown>[];
  summary: string;
}

function jobRows(): ResultSet {
  return {
    columns: ["Job Title", "Company", "Location", "Salary", "Easy Apply", "Status"],
    rows: [
      { "Job Title": "Senior React Developer", Company: "Zalando", Location: "Berlin, DE (Remote)", Salary: "€75,000 - €95,000", "Easy Apply": "Yes", Status: "New" },
      { "Job Title": "Frontend Engineer (React)", Company: "N26", Location: "Berlin, DE", Salary: "€68,000 - €88,000", "Easy Apply": "Yes", Status: "New" },
      { "Job Title": "React Developer", Company: "Delivery Hero", Location: "Remote (DE)", Salary: "€70,000 - €90,000", "Easy Apply": "No", Status: "New" },
      { "Job Title": "Full Stack Engineer", Company: "Trade Republic", Location: "Berlin, DE", Salary: "€80,000 - €100,000", "Easy Apply": "Yes", Status: "New" },
      { "Job Title": "Senior Frontend Developer", Company: "Celonis", Location: "Munich, DE (Hybrid)", Salary: "€85,000 - €110,000", "Easy Apply": "No", Status: "New" },
      { "Job Title": "React Native Developer", Company: "GetYourGuide", Location: "Berlin, DE", Salary: "€72,000 - €92,000", "Easy Apply": "Yes", Status: "New" },
      { "Job Title": "UI Engineer (React)", Company: "Personio", Location: "Munich, DE (Remote)", Salary: "€78,000 - €98,000", "Easy Apply": "Yes", Status: "New" },
      { "Job Title": "Frontend Lead", Company: "Wefox", Location: "Berlin, DE", Salary: "€95,000 - €120,000", "Easy Apply": "No", Status: "New" },
    ],
    summary: "Found 8 matching React Developer roles in Germany; 5 support Easy Apply.",
  };
}

function priceRows(): ResultSet {
  return {
    columns: ["Product", "Site", "Price", "In Stock", "Checked"],
    rows: [
      { Product: "iPhone 15 Pro Max 256GB", Site: "Amazon", Price: "$1,149.00", "In Stock": "Yes", Checked: "just now" },
      { Product: "iPhone 15 Pro Max 256GB", Site: "Best Buy", Price: "$1,199.99", "In Stock": "Yes", Checked: "just now" },
      { Product: "iPhone 15 Pro Max 256GB", Site: "Apple", Price: "$1,199.00", "In Stock": "Yes", Checked: "just now" },
      { Product: "MagSafe Charger", Site: "Amazon", Price: "$34.99", "In Stock": "Yes", Checked: "just now" },
      { Product: "AppleCare+ (iPhone 15 Pro Max)", Site: "Apple", Price: "$199.00", "In Stock": "Yes", Checked: "just now" },
    ],
    summary: "Cheapest iPhone 15 Pro Max found at Amazon ($1,149.00) — $50.99 below Best Buy.",
  };
}

function leadRows(): ResultSet {
  return {
    columns: ["Name", "Company", "Email", "Source"],
    rows: [
      { Name: "Sarah Chen", Company: "Flowstate AI", Email: "sarah@flowstate.ai", Source: "crunchbase.com" },
      { Name: "Marcus Lee", Company: "Gridline", Email: "marcus@gridline.io", Source: "crunchbase.com" },
      { Name: "Priya Nair", Company: "Loopbase", Email: "priya@loopbase.com", Source: "linkedin.com" },
      { Name: "David Okafor", Company: "Stackpilot", Email: "david@stackpilot.dev", Source: "crunchbase.com" },
      { Name: "Elena Rossi", Company: "Quanta Labs", Email: "elena@quantalabs.co", Source: "company-site" },
      { Name: "Tom Becker", Company: "Shipfast", Email: "tom@shipfast.app", Source: "linkedin.com" },
    ],
    summary: "Extracted 6 qualified leads matching the SaaS founder ICP, all with verified emails.",
  };
}

function searchRows(): ResultSet {
  return {
    columns: ["Rank", "Title", "URL", "Snippet"],
    rows: [
      { Rank: 1, Title: "AI Browser Commander — Autonomous Web Automation", URL: "aibrowser.dev", Snippet: "Describe your goal and watch AI browse and get it done." },
      { Rank: 2, Title: "Top 10 Browser Automation Tools in 2026", URL: "techradar.com", Snippet: "A roundup of the best AI-driven automation platforms." },
      { Rank: 3, Title: "Playwright vs Browser Use: A Comparison", URL: "dev.to", Snippet: "Which automation stack should you pick this year?" },
      { Rank: 4, Title: "Building AI Agents That Use the Browser", URL: "medium.com", Snippet: "A practical guide to autonomous browsing agents." },
      { Rank: 5, Title: "OpenClaw: Open-Source Web Agent Framework", URL: "github.com", Snippet: "Stream agent steps and extract structured data." },
    ],
    summary: "Extracted the top 5 organic Google results for the query.",
  };
}

function emailRows(): ResultSet {
  return {
    columns: ["Name", "Company", "Email", "Source"],
    rows: [
      { Name: "Jane Doe", Company: "Example Inc", Email: "jane.doe@example.com", Source: "/team" },
      { Name: "John Smith", Company: "Example Inc", Email: "john.smith@example.com", Source: "/about" },
      { Name: "Support", Company: "Example Inc", Email: "support@example.com", Source: "/contact" },
    ],
    summary: "Found 3 publicly listed email addresses across the site.",
  };
}

function genericRows(): ResultSet {
  return {
    columns: ["Field", "Value"],
    rows: [
      { Field: "Page Title", Value: "Example Domain" },
      { Field: "Status", Value: "Loaded successfully" },
      { Field: "Links Found", Value: "42" },
      { Field: "Images Found", Value: "11" },
      { Field: "Forms Found", Value: "1" },
    ],
    summary: "Extracted generic page metadata from the target URL.",
  };
}

/** Pick a realistic result set based on agent type + prompt keywords. */
function pickResultSet(agentType: string, prompt: string): ResultSet {
  const p = (prompt || "").toLowerCase();
  if (p.includes("job") || p.includes("apply") || p.includes("hiring")) return jobRows();
  if (p.includes("price") || p.includes("product") || p.includes("store") || p.includes("shop") || agentType === "monitoring") return priceRows();
  if (p.includes("lead") || p.includes("contact") || p.includes("founder")) return leadRows();
  if (p.includes("email")) return emailRows();
  if (p.includes("search") || p.includes("google") || agentType === "research" || agentType === "extraction") return searchRows();
  return genericRows();
}

/* ------------------------------------------------------------------ */
/* Mock steps + results for a given task                               */
/* ------------------------------------------------------------------ */

/** Build a full 8-step `TaskStep[]` (all completed) for a task. */
export function mockSteps(taskId: string): TaskStep[] {
  const base = NOW - DEMO_PIPELINE.length * 1500;
  return DEMO_PIPELINE.map((step, i) => ({
    id: `step-${taskId}-${i + 1}`,
    task_id: taskId,
    step_number: i + 1,
    title: step.title,
    description: step.description,
    status: "completed",
    screenshot_url: null,
    reasoning: step.reasoning,
    timestamp: new Date(base + i * 1500).toISOString(),
  }));
}

/** Build a realistic `TaskResult` for a task based on its agent + prompt. */
export function mockResult(task: Task): TaskResult {
  const rs = pickResultSet(task.agent_type, task.prompt);
  const duration = DEMO_PIPELINE.reduce((sum, _s, i) => sum + stepDelaySeconds(i), 0);
  return {
    id: `result-${task.id}`,
    task_id: task.id,
    columns: rs.columns,
    rows: rs.rows,
    summary: rs.summary,
    duration_seconds: Number(duration.toFixed(1)),
    success: task.status !== "failed",
    created_at: task.completed_at || new Date().toISOString(),
  };
}

/* ------------------------------------------------------------------ */
/* Dashboard stats (matching the screenshot)                           */
/* ------------------------------------------------------------------ */

function buildActivity(): ActivityPoint[] {
  // Last 7 days, oldest -> newest, with realistic synthesized numbers.
  const series: { completed: number; successful: number; failed: number }[] = [
    { completed: 142, successful: 131, failed: 11 },
    { completed: 168, successful: 159, failed: 9 },
    { completed: 151, successful: 140, failed: 11 },
    { completed: 189, successful: 178, failed: 11 },
    { completed: 176, successful: 167, failed: 9 },
    { completed: 203, successful: 191, failed: 12 },
    { completed: 195, successful: 184, failed: 11 },
  ];
  return series.map((s, i) => ({
    date: daysAgo(6 - i).slice(0, 10),
    completed: s.completed,
    successful: s.successful,
    failed: s.failed,
  }));
}

const mockSystemStatus: SystemStatusItem[] = [
  { name: "Browser", status: "Healthy", detail: "Chrome 124.0.6367.91" },
  { name: "Agent", status: "Active", detail: "JobFinder Agent" },
  { name: "Database", status: "Healthy", detail: "Primary Cluster" },
  { name: "API", status: "Healthy", detail: "v2.4.1" },
];

export const mockDashboardStats: DashboardStats = {
  total_tasks: 1284,
  completed_tasks: 982,
  failed_tasks: 71,
  running_tasks: 4,
  success_rate: 92.4,
  time_saved_hours: 342.1,
  total_tasks_delta: 24.3,
  completed_delta: 18.7,
  success_rate_delta: 6.2,
  time_saved_delta: 12.4,
  activity: buildActivity(),
  system_status: mockSystemStatus,
};

/* ------------------------------------------------------------------ */
/* Live reasoning feed (for the live task page)                        */
/* ------------------------------------------------------------------ */

export const mockReasoningFeed: string[] = [
  "Parsing the natural-language goal into an action plan.",
  "Selecting the Browser Agent with data-extraction capabilities.",
  "Launching a clean Chromium session in headless mode.",
  "Navigating to the target URL and waiting for network idle.",
  "Dismissing the cookie consent banner.",
  "Typing the search query into the primary input field.",
  "Applying location and recency filters.",
  "Detecting the results container and inferring the row schema.",
  "Extracting each result row and normalizing the fields.",
  "Deduplicating rows and checking for missing values.",
  "Persisting the structured result set to the database.",
  "Task complete — results are ready to export.",
];

/* ------------------------------------------------------------------ */
/* simulateExecution — client-side WSMessage driver                    */
/* ------------------------------------------------------------------ */

export interface SimulateHandlers {
  onMessage: (message: WSMessage) => void;
}

/**
 * Drive the SAME `WSMessage` event sequence the backend websocket emits, on a
 * timer, so the Live Task page works with zero backend. Returns a cleanup
 * function that cancels all pending timers.
 *
 * Emits, per step: `status` (first only), `step` (in_progress), `reasoning`,
 * `log`, `progress`, then `step` (completed). During "Extracting Data" it emits
 * a `result`. Ends with a `done` event. Timings are scaled down (~10x faster
 * than the backend) so the simulation feels live without dragging.
 */
export function simulateExecution(task: Task, handlers: SimulateHandlers): () => void {
  const timers: ReturnType<typeof setTimeout>[] = [];
  let cancelled = false;
  const start = Date.now();

  const total = DEMO_PIPELINE.length;
  const resultSet = pickResultSet(task.agent_type, task.prompt);

  const schedule = (delayMs: number, fn: () => void) => {
    const t = setTimeout(() => {
      if (cancelled) return;
      fn();
    }, delayMs);
    timers.push(t);
  };

  const emit = (message: WSMessage) => {
    if (cancelled) return;
    handlers.onMessage(message);
  };

  // Scale the backend cadence down so the demo is snappy but believable.
  const SCALE = 0.85; // seconds -> seconds multiplier
  let cursorMs = 0;

  // Kick off: mark running.
  schedule(0, () => {
    emit({ type: "status", status: "running" });
  });

  for (let i = 0; i < total; i++) {
    const step = DEMO_PIPELINE[i];
    const isFinal = i === total - 1;
    const stepDurationMs = stepDelaySeconds(i) * SCALE * 1000;
    const stepStartMs = cursorMs;

    // Step begins (in_progress).
    schedule(stepStartMs, () => {
      const ts = new Date().toISOString();
      emit({
        type: "step",
        step: {
          id: `sim-${task.id}-${i + 1}`,
          task_id: task.id,
          step_number: i + 1,
          title: step.title,
          description: step.description,
          status: isFinal ? "completed" : "in_progress",
          screenshot_url: null,
          reasoning: step.reasoning,
          timestamp: ts,
        },
      });
      emit({ type: "reasoning", message: step.reasoning, timestamp: ts });
      emit({
        type: "log",
        level: "info",
        message: `[${step.title}] ${step.description}…`,
        timestamp: ts,
      });
    });

    if (isFinal) {
      // Final "Completed" step: emit progress 100 + done.
      schedule(stepStartMs + 120, () => {
        const elapsed = (Date.now() - start) / 1000;
        emit({
          type: "progress",
          progress: 100,
          current_step: step.title,
          elapsed: Number(elapsed.toFixed(1)),
          eta: 0,
        });
      });
      schedule(stepStartMs + 260, () => {
        emit({
          type: "done",
          status: "completed",
          task: { ...task, status: "completed", progress: 100, completed_at: new Date().toISOString() },
        });
      });
      cursorMs = stepStartMs + 300;
      continue;
    }

    // Mid-step progress update.
    schedule(stepStartMs + stepDurationMs * 0.4, () => {
      const progress = Math.min(99, Math.round(((i + 1) / total) * 100));
      const elapsed = (Date.now() - start) / 1000;
      const remainingSteps = total - 1 - i;
      const eta = Number((remainingSteps * stepDelaySeconds(i) * SCALE).toFixed(1));
      emit({
        type: "progress",
        progress,
        current_step: step.title,
        elapsed: Number(elapsed.toFixed(1)),
        eta,
      });
    });

    // During "Extracting Data" -> emit result mid-pipeline.
    if (step.title === "Extracting Data") {
      schedule(stepStartMs + stepDurationMs * 0.7, () => {
        const duration = DEMO_PIPELINE.reduce((sum, _s, idx) => sum + stepDelaySeconds(idx), 0);
        emit({
          type: "result",
          result: {
            id: `sim-result-${task.id}`,
            task_id: task.id,
            columns: resultSet.columns,
            rows: resultSet.rows,
            summary: resultSet.summary,
            duration_seconds: Number(duration.toFixed(1)),
            success: true,
            created_at: new Date().toISOString(),
          },
        });
        emit({
          type: "log",
          level: "info",
          message: `Extracted ${resultSet.rows.length} rows of structured data.`,
          timestamp: new Date().toISOString(),
        });
      });
    }

    // Step completes.
    schedule(stepStartMs + stepDurationMs, () => {
      emit({
        type: "step",
        step: {
          id: `sim-${task.id}-${i + 1}`,
          task_id: task.id,
          step_number: i + 1,
          title: step.title,
          description: step.description,
          status: "completed",
          screenshot_url: null,
          reasoning: step.reasoning,
          timestamp: new Date().toISOString(),
        },
      });
    });

    cursorMs = stepStartMs + stepDurationMs;
  }

  return () => {
    cancelled = true;
    for (const t of timers) clearTimeout(t);
    timers.length = 0;
  };
}
