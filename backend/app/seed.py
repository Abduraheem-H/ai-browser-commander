"""Idempotent database seeding for AI Browser Commander.

Creates the demo user, the catalog of agents and templates, and a set of
realistic demo tasks (with execution steps + results) so the UI looks alive
on first boot. Safe to call repeatedly: every record is keyed by a natural
unique field (email / slug / title) and skipped if it already exists.

Called from ``app.main`` on startup when ``settings.AUTO_SEED`` is true:

    init_db()
    if settings.AUTO_SEED:
        seed()
"""

from __future__ import annotations

from datetime import datetime, timedelta

from app.core.config import settings
from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models import (
    Agent,
    Task,
    TaskResult,
    TaskStep,
    Template,
    User,
)

# Anchor "now" once per seed run so the spread of created/started/completed
# timestamps is internally consistent.
NOW = datetime.utcnow()


# --------------------------------------------------------------------------- #
# Agents
# --------------------------------------------------------------------------- #
def _agent_payloads() -> list[dict]:
    """The 6 global agents that power the platform (matches the UI)."""
    return [
        {
            "slug": "browser",
            "name": "Browser Agent",
            "description": (
                "General-purpose web automation agent that can navigate, click, "
                "type, and extract data from any website like a human would."
            ),
            "icon": "globe",
            "category": "General",
            "capabilities": [
                "Page navigation",
                "Form filling",
                "Click & type actions",
                "Data extraction",
                "Screenshot capture",
                "Multi-tab handling",
            ],
            "status": "active",
            "tasks_completed": 1248,
            "success_rate": 97.2,
            "avg_runtime": "42s",
            "health": "Healthy",
        },
        {
            "slug": "research",
            "name": "Research Agent",
            "description": (
                "Searches the web, reads articles, and synthesizes concise, "
                "source-backed summaries from across many pages."
            ),
            "icon": "search",
            "category": "Research",
            "capabilities": [
                "Web search",
                "Multi-source reading",
                "Summarization",
                "Citation tracking",
                "Trend analysis",
            ],
            "status": "active",
            "tasks_completed": 896,
            "success_rate": 95.1,
            "avg_runtime": "1m 18s",
            "health": "Healthy",
        },
        {
            "slug": "extraction",
            "name": "Data Extraction Agent",
            "description": (
                "Specialized scraper that turns messy pages and lists into clean, "
                "structured tables ready for export."
            ),
            "icon": "file-text",
            "category": "Data",
            "capabilities": [
                "Structured scraping",
                "Pagination handling",
                "Schema inference",
                "CSV / JSON export",
                "Deduplication",
            ],
            "status": "active",
            "tasks_completed": 729,
            "success_rate": 98.3,
            "avg_runtime": "55s",
            "health": "Healthy",
        },
        {
            "slug": "form_filler",
            "name": "Form Filler Agent",
            "description": (
                "Reliably completes and submits complex multi-step web forms, "
                "applications, and checkout flows."
            ),
            "icon": "clipboard-pen",
            "category": "Productivity",
            "capabilities": [
                "Field detection",
                "Multi-step forms",
                "File uploads",
                "Validation handling",
                "Auto-submit",
            ],
            "status": "active",
            "tasks_completed": 602,
            "success_rate": 94.4,
            "avg_runtime": "1m 05s",
            "health": "Healthy",
        },
        {
            "slug": "monitoring",
            "name": "Monitoring Agent",
            "description": (
                "Watches pages, prices, and competitors on a schedule and alerts "
                "you the moment something changes."
            ),
            "icon": "activity",
            "category": "Monitoring",
            "capabilities": [
                "Change detection",
                "Price tracking",
                "Scheduled checks",
                "Diff snapshots",
                "Alerting",
            ],
            "status": "active",
            "tasks_completed": 415,
            "success_rate": 96.0,
            "avg_runtime": "28s",
            "health": "Healthy",
        },
        {
            "slug": "scheduler",
            "name": "Scheduler Agent",
            "description": (
                "Orchestrates recurring and cron-based automations, queuing and "
                "dispatching work to the other agents."
            ),
            "icon": "calendar",
            "category": "Automation",
            "capabilities": [
                "Cron scheduling",
                "Recurring runs",
                "Queue management",
                "Retry policies",
                "Run history",
            ],
            "status": "idle",
            "tasks_completed": 231,
            "success_rate": 93.2,
            "avg_runtime": "0s",
            "health": "Idle",
        },
    ]


def _seed_agents(db) -> None:
    for payload in _agent_payloads():
        exists = db.query(Agent).filter(Agent.slug == payload["slug"]).first()
        if exists:
            continue
        db.add(Agent(**payload))
    db.commit()


# --------------------------------------------------------------------------- #
# Templates
# --------------------------------------------------------------------------- #
def _template_payloads() -> list[dict]:
    """The 8 starter templates surfaced in the Templates gallery."""
    return [
        {
            "slug": "job-application-tracker",
            "title": "Job Application Tracker",
            "category": "Jobs",
            "description": (
                "Search job boards for matching roles, capture key details, and "
                "track which ones you've applied to — all in one table."
            ),
            "estimated_time": "~15 min",
            "difficulty": "easy",
            "icon": "briefcase",
            "tags": ["jobs", "tracking", "applications", "popular"],
            "required_inputs": [
                {
                    "name": "role",
                    "label": "Job Title / Role",
                    "type": "text",
                    "placeholder": "React Developer",
                },
                {
                    "name": "location",
                    "label": "Location",
                    "type": "text",
                    "placeholder": "Berlin, Germany",
                },
                {
                    "name": "board_url",
                    "label": "Job Board URL",
                    "type": "url",
                    "placeholder": "https://www.linkedin.com/jobs",
                },
            ],
            "default_prompt": (
                "Find open React Developer positions in Germany. For each listing "
                "capture the job title, company, location, salary range, whether it "
                "supports Easy Apply, and the application status."
            ),
            "default_target_url": "https://www.linkedin.com/jobs",
            "steps_preview": [
                "Open the job board",
                "Search and filter roles",
                "Extract listing details",
                "Build the tracker table",
            ],
            "popular": True,
            "uses": 4821,
            "success_rate": 97.2,
        },
        {
            "slug": "product-price-monitor",
            "title": "Product Price Monitor",
            "category": "E-commerce",
            "description": (
                "Watch product prices across one or more stores and report when "
                "prices drop or items come back in stock."
            ),
            "estimated_time": "~10 min",
            "difficulty": "medium",
            "icon": "shopping-cart",
            "tags": ["ecommerce", "price", "monitoring"],
            "required_inputs": [
                {
                    "name": "product",
                    "label": "Product Name",
                    "type": "text",
                    "placeholder": "iPhone 15 Pro Max",
                },
                {
                    "name": "store_url",
                    "label": "Store URL",
                    "type": "url",
                    "placeholder": "https://www.amazon.com",
                },
            ],
            "default_prompt": (
                "Track the price and availability of the given product on the "
                "store. Return product name, site, current price, in-stock status, "
                "and the time checked."
            ),
            "default_target_url": "https://www.amazon.com",
            "steps_preview": [
                "Open the store",
                "Locate the product",
                "Read price & stock",
                "Record the snapshot",
            ],
            "popular": False,
            "uses": 3140,
            "success_rate": 95.6,
        },
        {
            "slug": "lead-generation-scraper",
            "title": "Lead Generation Scraper",
            "category": "Lead Gen",
            "description": (
                "Collect company and contact details from directories and listing "
                "pages into a clean, exportable leads list."
            ),
            "estimated_time": "~20 min",
            "difficulty": "medium",
            "icon": "users",
            "tags": ["leads", "sales", "contacts", "scraping"],
            "required_inputs": [
                {
                    "name": "industry",
                    "label": "Industry / Niche",
                    "type": "text",
                    "placeholder": "SaaS startups",
                },
                {
                    "name": "directory_url",
                    "label": "Directory URL",
                    "type": "url",
                    "placeholder": "https://www.crunchbase.com",
                },
            ],
            "default_prompt": (
                "Scrape leads from the directory. For each company capture the "
                "contact name, company, email, and the source page."
            ),
            "default_target_url": "https://www.crunchbase.com",
            "steps_preview": [
                "Open the directory",
                "Paginate through results",
                "Extract contact details",
                "Deduplicate leads",
            ],
            "popular": False,
            "uses": 2587,
            "success_rate": 93.9,
        },
        {
            "slug": "research-summarizer",
            "title": "Research Summarizer",
            "category": "Research",
            "description": (
                "Read across multiple sources on a topic and produce a concise, "
                "cited summary of the key findings."
            ),
            "estimated_time": "~12 min",
            "difficulty": "easy",
            "icon": "book-open",
            "tags": ["research", "summary", "ai"],
            "required_inputs": [
                {
                    "name": "topic",
                    "label": "Research Topic",
                    "type": "text",
                    "placeholder": "Latest AI agent frameworks",
                },
                {
                    "name": "source_url",
                    "label": "Starting Source URL",
                    "type": "url",
                    "placeholder": "https://www.producthunt.com",
                },
            ],
            "default_prompt": (
                "Research the latest AI tools on Product Hunt and summarize the top "
                "results with name, tagline, category, and votes."
            ),
            "default_target_url": "https://www.producthunt.com",
            "steps_preview": [
                "Search the topic",
                "Read top sources",
                "Extract key points",
                "Write the summary",
            ],
            "popular": False,
            "uses": 1962,
            "success_rate": 96.4,
        },
        {
            "slug": "form-auto-filler",
            "title": "Form Auto Filler",
            "category": "Productivity",
            "description": (
                "Automatically complete and submit repetitive web forms using a "
                "saved profile of your details."
            ),
            "estimated_time": "~8 min",
            "difficulty": "easy",
            "icon": "clipboard-pen",
            "tags": ["forms", "productivity", "automation"],
            "required_inputs": [
                {
                    "name": "form_url",
                    "label": "Form URL",
                    "type": "url",
                    "placeholder": "https://example.com/apply",
                },
                {
                    "name": "profile",
                    "label": "Profile Notes",
                    "type": "textarea",
                    "placeholder": "Name, email, phone, cover letter...",
                },
            ],
            "default_prompt": (
                "Fill out the form at the target URL using the provided profile "
                "details and submit it. Report each field filled and the result."
            ),
            "default_target_url": "https://example.com/apply",
            "steps_preview": [
                "Open the form",
                "Detect fields",
                "Fill values",
                "Submit & confirm",
            ],
            "popular": False,
            "uses": 1488,
            "success_rate": 94.1,
        },
        {
            "slug": "competitor-watcher",
            "title": "Competitor Watcher",
            "category": "Monitoring",
            "description": (
                "Keep tabs on competitor pages — pricing, features, and "
                "announcements — and surface what changed."
            ),
            "estimated_time": "~18 min",
            "difficulty": "medium",
            "icon": "radar",
            "tags": ["monitoring", "competitors", "marketing"],
            "required_inputs": [
                {
                    "name": "competitor",
                    "label": "Competitor Name",
                    "type": "text",
                    "placeholder": "Acme Inc.",
                },
                {
                    "name": "page_url",
                    "label": "Page URL",
                    "type": "url",
                    "placeholder": "https://competitor.com/pricing",
                },
            ],
            "default_prompt": (
                "Monitor the competitor's pricing page and report any changes to "
                "plans, prices, or features since the last check."
            ),
            "default_target_url": "https://competitor.com/pricing",
            "steps_preview": [
                "Open the page",
                "Snapshot content",
                "Compare to baseline",
                "Report changes",
            ],
            "popular": False,
            "uses": 1203,
            "success_rate": 95.0,
        },
        {
            "slug": "email-extraction-bot",
            "title": "Email Extraction Bot",
            "category": "Data",
            "description": (
                "Pull email addresses and contact info from web pages into a tidy "
                "contact list you can export."
            ),
            "estimated_time": "~8 min",
            "difficulty": "easy",
            "icon": "mail",
            "tags": ["data", "email", "contacts", "scraping"],
            "required_inputs": [
                {
                    "name": "page_url",
                    "label": "Page URL",
                    "type": "url",
                    "placeholder": "https://example.com/team",
                },
            ],
            "default_prompt": (
                "Extract all contact names, companies, and email addresses from the "
                "page and return them as a structured contact list."
            ),
            "default_target_url": "https://example.com/team",
            "steps_preview": [
                "Open the page",
                "Scan for contacts",
                "Extract emails",
                "Build contact list",
            ],
            "popular": False,
            "uses": 1077,
            "success_rate": 97.8,
        },
        {
            "slug": "website-qa-tester",
            "title": "Website QA Tester",
            "category": "DevOps",
            "description": (
                "Walk through critical user flows on a site, verify pages load and "
                "links work, and flag broken or slow paths."
            ),
            "estimated_time": "~18 min",
            "difficulty": "hard",
            "icon": "shield-check",
            "tags": ["devops", "qa", "testing", "monitoring"],
            "required_inputs": [
                {
                    "name": "site_url",
                    "label": "Site URL",
                    "type": "url",
                    "placeholder": "https://yourapp.com",
                },
                {
                    "name": "flows",
                    "label": "Flows to Test",
                    "type": "textarea",
                    "placeholder": "Sign up, log in, checkout...",
                },
            ],
            "default_prompt": (
                "Run a QA pass over the site's key flows. For each step report the "
                "page, the check performed, the result, and any errors found."
            ),
            "default_target_url": "https://yourapp.com",
            "steps_preview": [
                "Open the site",
                "Run each flow",
                "Verify pages & links",
                "Report findings",
            ],
            "popular": False,
            "uses": 864,
            "success_rate": 91.5,
        },
    ]


def _seed_templates(db) -> None:
    for payload in _template_payloads():
        exists = db.query(Template).filter(Template.slug == payload["slug"]).first()
        if exists:
            continue
        db.add(Template(**payload))
    db.commit()


# --------------------------------------------------------------------------- #
# Demo user
# --------------------------------------------------------------------------- #
def _seed_user(db) -> User:
    user = db.query(User).filter(User.email == settings.DEMO_EMAIL).first()
    if user:
        return user
    user = User(
        email=settings.DEMO_EMAIL,
        full_name="Abebe Dev",
        hashed_password=hash_password(settings.DEMO_PASSWORD),
        plan="Pro Plan",
        avatar_url=None,
        is_active=True,
        browser_provider=settings.BROWSER_PROVIDER,
        theme="dark",
        notify_email=True,
        created_at=NOW - timedelta(days=21),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


# --------------------------------------------------------------------------- #
# Demo tasks (+ steps + results)
# --------------------------------------------------------------------------- #
# Each task definition carries its own step titles, result columns/rows, and a
# relative time offset (minutes ago that it was created). All are owned by the
# demo user. Re-running seed() is a no-op once these titles exist.
def _task_definitions() -> list[dict]:
    return [
        {
            "title": "Apply to React Developer jobs in Germany",
            "prompt": (
                "Find open React Developer positions in Germany on LinkedIn. Capture "
                "the job title, company, location, salary, whether Easy Apply is "
                "available, and the application status."
            ),
            "target_url": "https://www.linkedin.com/jobs",
            "status": "running",
            "progress": 62,
            "agent_type": "browser",
            "priority": "high",
            "max_steps": 25,
            "output_format": "json",
            "error_message": None,
            "created_minutes_ago": 9,
            "duration_seconds": 0.0,
            "columns": ["Job Title", "Company", "Location", "Salary", "Easy Apply", "Status"],
            "rows": [
                {
                    "Job Title": "Senior React Developer",
                    "Company": "Zalando",
                    "Location": "Berlin, Germany",
                    "Salary": "€75,000 - €90,000",
                    "Easy Apply": "Yes",
                    "Status": "Applied",
                },
                {
                    "Job Title": "Frontend Engineer (React)",
                    "Company": "N26",
                    "Location": "Berlin, Germany",
                    "Salary": "€68,000 - €82,000",
                    "Easy Apply": "Yes",
                    "Status": "Applied",
                },
                {
                    "Job Title": "React Developer",
                    "Company": "Delivery Hero",
                    "Location": "Berlin, Germany",
                    "Salary": "€65,000 - €78,000",
                    "Easy Apply": "No",
                    "Status": "Reviewing",
                },
                {
                    "Job Title": "Full Stack Developer (React/Node)",
                    "Company": "Trade Republic",
                    "Location": "Berlin, Germany",
                    "Salary": "€70,000 - €88,000",
                    "Easy Apply": "Yes",
                    "Status": "Applied",
                },
            ],
            "summary": (
                "Found 28 matching React roles in Germany; auto-applied to 14 with "
                "Easy Apply enabled."
            ),
        },
        {
            "title": "Monitor Shopify store performance",
            "prompt": (
                "Check the Shopify store dashboard and report key performance "
                "metrics: sessions, conversion rate, orders, and revenue."
            ),
            "target_url": "https://admin.shopify.com",
            "status": "completed",
            "progress": 100,
            "agent_type": "monitoring",
            "priority": "medium",
            "max_steps": 20,
            "output_format": "json",
            "error_message": None,
            "created_minutes_ago": 95,
            "duration_seconds": 41.8,
            "columns": ["Metric", "Value", "Change", "Status"],
            "rows": [
                {"Metric": "Sessions (24h)", "Value": "12,480", "Change": "+8.2%", "Status": "Up"},
                {"Metric": "Conversion Rate", "Value": "3.4%", "Change": "+0.3%", "Status": "Up"},
                {"Metric": "Orders", "Value": "418", "Change": "+5.1%", "Status": "Up"},
                {"Metric": "Revenue", "Value": "$38,210", "Change": "+11.0%", "Status": "Up"},
            ],
            "summary": "Store performance up across all key metrics over the last 24 hours.",
        },
        {
            "title": "Track product prices on Amazon",
            "prompt": (
                "Track current prices and stock for a list of products on Amazon. "
                "Return product, site, price, in-stock status, and time checked."
            ),
            "target_url": "https://www.amazon.com",
            "status": "completed",
            "progress": 100,
            "agent_type": "monitoring",
            "priority": "medium",
            "max_steps": 18,
            "output_format": "csv",
            "error_message": None,
            "created_minutes_ago": 180,
            "duration_seconds": 33.2,
            "columns": ["Product", "Site", "Price", "In Stock", "Checked"],
            "rows": [
                {"Product": "Sony WH-1000XM5", "Site": "Amazon", "Price": "$328.00", "In Stock": "Yes", "Checked": "2m ago"},
                {"Product": "Kindle Paperwhite", "Site": "Amazon", "Price": "$139.99", "In Stock": "Yes", "Checked": "2m ago"},
                {"Product": "Anker 737 Power Bank", "Site": "Amazon", "Price": "$109.99", "In Stock": "No", "Checked": "2m ago"},
                {"Product": "Logitech MX Master 3S", "Site": "Amazon", "Price": "$99.99", "In Stock": "Yes", "Checked": "2m ago"},
            ],
            "summary": "Checked 4 products; 1 price drop detected and 1 item out of stock.",
        },
        {
            "title": "Extract Google search results",
            "prompt": (
                "Run a Google search for the given query and extract the top organic "
                "results: title, URL, and snippet."
            ),
            "target_url": "https://www.google.com/search",
            "status": "completed",
            "progress": 100,
            "agent_type": "extraction",
            "priority": "low",
            "max_steps": 15,
            "output_format": "json",
            "error_message": None,
            "created_minutes_ago": 320,
            "duration_seconds": 22.6,
            "columns": ["Rank", "Title", "URL", "Snippet"],
            "rows": [
                {"Rank": "1", "Title": "Best AI Browser Automation Tools 2026", "URL": "https://example.com/ai-tools", "Snippet": "A roundup of the leading browser automation platforms..."},
                {"Rank": "2", "Title": "Playwright vs Puppeteer", "URL": "https://example.com/playwright-vs-puppeteer", "Snippet": "Comparing the two most popular automation libraries..."},
                {"Rank": "3", "Title": "How AI Agents Browse the Web", "URL": "https://example.com/ai-agents-web", "Snippet": "An explainer on how LLM-driven agents navigate pages..."},
                {"Rank": "4", "Title": "Web Scraping Legal Guide", "URL": "https://example.com/scraping-legal", "Snippet": "What you need to know before scraping a website..."},
            ],
            "summary": "Extracted the top 4 organic results for the target query.",
        },
        {
            "title": "Download YouTube channel transcripts",
            "prompt": (
                "Open the YouTube channel and download transcripts for the latest "
                "videos, then compile them into a single document."
            ),
            "target_url": "https://www.youtube.com",
            "status": "failed",
            "progress": 38,
            "agent_type": "extraction",
            "priority": "medium",
            "max_steps": 22,
            "output_format": "json",
            "error_message": (
                "Transcript download blocked: the channel disabled captions on 3 of "
                "the target videos and YouTube returned a 429 rate-limit response."
            ),
            "created_minutes_ago": 510,
            "duration_seconds": 18.4,
            "columns": ["Video", "Transcript", "Status"],
            "rows": [
                {"Video": "Episode 102 — AI Agents", "Transcript": "Available", "Status": "Downloaded"},
                {"Video": "Episode 101 — Browser Use", "Transcript": "Disabled", "Status": "Failed"},
            ],
            "summary": "Partial run: 1 transcript downloaded before rate limiting halted the job.",
        },
        {
            "title": "Compare iPhone 15 Pro Max prices across 3 stores",
            "prompt": (
                "Compare the price and availability of the iPhone 15 Pro Max across "
                "Amazon, Best Buy, and Apple. Return product, site, price, stock, "
                "and the time checked."
            ),
            "target_url": "https://www.google.com/shopping",
            "status": "completed",
            "progress": 100,
            "agent_type": "monitoring",
            "priority": "high",
            "max_steps": 20,
            "output_format": "csv",
            "error_message": None,
            "created_minutes_ago": 1440,
            "duration_seconds": 47.9,
            "columns": ["Product", "Site", "Price", "In Stock", "Checked"],
            "rows": [
                {"Product": "iPhone 15 Pro Max 256GB", "Site": "Apple", "Price": "$1,199.00", "In Stock": "Yes", "Checked": "just now"},
                {"Product": "iPhone 15 Pro Max 256GB", "Site": "Best Buy", "Price": "$1,179.99", "In Stock": "Yes", "Checked": "just now"},
                {"Product": "iPhone 15 Pro Max 256GB", "Site": "Amazon", "Price": "$1,164.00", "In Stock": "Limited", "Checked": "just now"},
            ],
            "summary": "Amazon has the lowest price at $1,164.00; stock is limited there.",
        },
        {
            "title": "Summarize latest AI tools from Product Hunt",
            "prompt": (
                "Browse Product Hunt for today's top AI tools and summarize each: "
                "name, tagline, category, and votes."
            ),
            "target_url": "https://www.producthunt.com",
            "status": "completed",
            "progress": 100,
            "agent_type": "research",
            "priority": "low",
            "max_steps": 18,
            "output_format": "json",
            "error_message": None,
            "created_minutes_ago": 2880,
            "duration_seconds": 58.3,
            "columns": ["Name", "Tagline", "Category", "Votes"],
            "rows": [
                {"Name": "Agentify", "Tagline": "Build AI agents without code", "Category": "AI", "Votes": "1,284"},
                {"Name": "PixelMind", "Tagline": "Generative design copilot", "Category": "Design", "Votes": "972"},
                {"Name": "FlowScribe", "Tagline": "Auto-document your workflows", "Category": "Productivity", "Votes": "813"},
                {"Name": "DataPilot", "Tagline": "Chat with your database", "Category": "Data", "Votes": "754"},
            ],
            "summary": "Summarized the top 4 AI launches on Product Hunt for today.",
        },
    ]


# The demo execution pipeline mirrors the task executor's step titles so that
# completed/failed demo tasks show a believable timeline. (title, description)
_STEP_BLUEPRINT: list[tuple[str, str]] = [
    ("Planning", "Analyzing task requirements"),
    ("Opening Browser", "Launching browser and navigating"),
    ("Navigating", "Loading target page"),
    ("Searching", "Searching for matching results"),
    ("Extracting Data", "Extracting structured data"),
    ("Validating", "Validating extracted data"),
    ("Saving Results", "Persisting to database"),
    ("Completed", "Task finished successfully"),
]

# Per-step reasoning lines, used to populate the TaskStep.reasoning column.
_STEP_REASONING: list[str] = [
    "Interpreting the natural-language goal and breaking it into sub-tasks.",
    "Spinning up an isolated browser context and heading to the target URL.",
    "Waiting for the page to finish loading and the main content to render.",
    "Applying filters and locating the elements that match the request.",
    "Reading the matching elements and normalizing them into structured rows.",
    "Cross-checking the extracted values for completeness and accuracy.",
    "Writing the validated rows to the results store.",
    "All steps complete — results are ready for review and export.",
]


def _build_steps(task: Task, definition: dict, base_time: datetime) -> list[TaskStep]:
    """Create realistic TaskStep rows for a seeded task.

    Completed tasks get the full 8-step pipeline marked completed. A failed
    task gets the steps up to its failure point: the steps before the failure
    are completed, the step where it failed is marked failed, and the rest are
    omitted (so 6-8 rows total for completed; fewer for the failed task).
    """
    status = definition["status"]
    steps: list[TaskStep] = []

    if status == "failed":
        # The YouTube task fails partway through extraction.
        completed_count = 4  # Planning, Opening Browser, Navigating, Searching
        fail_index = 4  # Extracting Data
        total = fail_index + 1
    elif status == "running":
        # The in-flight LinkedIn task: first few steps done, one in progress.
        completed_count = 4
        total = 6  # show up to "Validating" with the current one in progress
    else:  # completed -> full pipeline (8 steps)
        completed_count = len(_STEP_BLUEPRINT)
        total = len(_STEP_BLUEPRINT)

    for i in range(total):
        title, description = _STEP_BLUEPRINT[i]
        if status == "failed" and i == fail_index:
            step_status = "failed"
        elif status == "running" and i >= completed_count:
            step_status = "in_progress"
        elif i < completed_count:
            step_status = "completed"
        else:
            step_status = "in_progress"

        steps.append(
            TaskStep(
                task_id=task.id,
                step_number=i + 1,
                title=title,
                description=description,
                status=step_status,
                screenshot_url=None,
                reasoning=_STEP_REASONING[i],
                timestamp=base_time + timedelta(seconds=4 * (i + 1)),
            )
        )
    return steps


def _seed_tasks(db, user: User) -> None:
    for definition in _task_definitions():
        exists = (
            db.query(Task)
            .filter(Task.user_id == user.id, Task.title == definition["title"])
            .first()
        )
        if exists:
            continue

        created_at = NOW - timedelta(minutes=definition["created_minutes_ago"])
        status = definition["status"]

        if status in ("completed", "failed"):
            started_at = created_at + timedelta(seconds=2)
            completed_at = started_at + timedelta(
                seconds=max(definition["duration_seconds"], 5.0)
            )
        elif status == "running":
            started_at = created_at + timedelta(seconds=2)
            completed_at = None
        else:
            started_at = None
            completed_at = None

        task = Task(
            user_id=user.id,
            title=definition["title"],
            prompt=definition["prompt"],
            target_url=definition["target_url"],
            status=status,
            progress=definition["progress"],
            agent_type=definition["agent_type"],
            priority=definition["priority"],
            max_steps=definition["max_steps"],
            output_format=definition["output_format"],
            error_message=definition["error_message"],
            created_at=created_at,
            started_at=started_at,
            completed_at=completed_at,
        )
        db.add(task)
        db.flush()  # assign task.id before building children

        # Steps
        for step in _build_steps(task, definition, started_at or created_at):
            db.add(step)

        # Result — created for completed and (partial) failed/running runs so the
        # results browser always has data to show.
        result = TaskResult(
            task_id=task.id,
            columns=definition["columns"],
            rows=definition["rows"],
            summary=definition["summary"],
            duration_seconds=definition["duration_seconds"],
            success=(status == "completed"),
            created_at=(completed_at or NOW),
        )
        db.add(result)

    db.commit()


# --------------------------------------------------------------------------- #
# Public entry point
# --------------------------------------------------------------------------- #
def seed(db=None) -> None:
    """Idempotently seed the database.

    If ``db`` is None a fresh SessionLocal is opened and closed here. When a
    session is supplied (e.g. from tests) it is used as-is and left open for
    the caller to manage.
    """
    own_session = db is None
    if own_session:
        db = SessionLocal()
    try:
        _seed_agents(db)
        _seed_templates(db)
        user = _seed_user(db)
        _seed_tasks(db, user)
    finally:
        if own_session:
            db.close()


if __name__ == "__main__":
    # Allow `python -m app.seed` for manual seeding.
    seed()
    print("Seed complete.")
