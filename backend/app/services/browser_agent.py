"""Browser agent abstraction.

``BrowserAgent`` is the seam between the task executor and whatever actually
"browses". In demo mode it returns realistic, deterministic mock data tailored
to the task's agent type and natural-language prompt so the UI looks alive with
zero external services. When ``BROWSER_PROVIDER`` is set to ``playwright`` it
delegates page navigation/capture to :func:`run_playwright_demo`.

Real autonomous-agent backends (Browser Use / OpenClaw) plug in at the marked
integration point in :meth:`extract` via :class:`OpenClawAdapter`.
"""

from __future__ import annotations

from typing import Optional

from app.core.config import settings


class BrowserAgent:
    """Produces structured results for a task, mock or real depending on provider."""

    def __init__(self, provider: Optional[str] = None) -> None:
        # Provider resolution order: explicit arg -> settings -> "demo".
        self.provider = (provider or settings.BROWSER_PROVIDER or "demo").lower()

    # ------------------------------------------------------------------ #
    # Navigation
    # ------------------------------------------------------------------ #
    async def navigate(self, url: str) -> dict:
        """"Open" a URL.

        In demo mode this is a no-op that simply echoes the target. With the
        Playwright provider it performs a real headless navigation + screenshot.
        """
        if self.provider == "playwright" and url:
            # Lazy import: keep Playwright off the startup import path.
            from app.services.playwright_runner import run_playwright_demo

            return await run_playwright_demo(url)

        # Demo / default: pretend navigation succeeded.
        return {"title": "Demo page", "url": url, "screenshot_url": None}

    # ------------------------------------------------------------------ #
    # Extraction
    # ------------------------------------------------------------------ #
    async def extract(
        self,
        prompt: str,
        agent_type: str,
        target_url: Optional[str] = None,
    ) -> dict:
        """Return structured results for the task.

        Demo mode shapes the columns/rows by inspecting ``agent_type`` and the
        ``prompt`` keywords. The real autonomous-agent integration point is
        clearly marked below.
        """
        # --------------------------------------------------------------- #
        # INTEGRATION POINT: Browser Use / OpenClaw
        # When provider is "openclaw" or "browser_use", delegate to the real
        # autonomous agent. It should perform the actual browsing and return
        # {"columns": [...], "rows": [...], "summary": ...}. The placeholder
        # adapter raises NotImplementedError until wired up, so we fall back to
        # mock data to keep the demo functional.
        # --------------------------------------------------------------- #
        if self.provider in ("openclaw", "browser_use"):
            try:
                from app.services.openclaw_adapter import OpenClawAdapter

                adapter = OpenClawAdapter()
                return await adapter.run(prompt=prompt, target_url=target_url)
            except NotImplementedError:
                # Real agent not configured yet — degrade to mock results.
                pass

        # If running under Playwright, do a real navigation so a live screenshot
        # is captured, then still return mock structured rows (full structured
        # extraction would be the job of a real autonomous agent).
        if self.provider == "playwright" and target_url:
            await self.navigate(target_url)

        return self._mock_extract(prompt=prompt, agent_type=agent_type)

    # ------------------------------------------------------------------ #
    # Mock data generation (deterministic, prompt/agent-aware)
    # ------------------------------------------------------------------ #
    def _mock_extract(self, prompt: str, agent_type: str) -> dict:
        """Build realistic mock columns/rows based on prompt + agent type."""
        text = f"{prompt} {agent_type}".lower()

        # --- Jobs / applications ------------------------------------------------
        if any(k in text for k in ("job", "apply", "career", "hiring", "developer", "recruit")):
            columns = ["Job Title", "Company", "Location", "Salary", "Easy Apply", "Status"]
            rows = [
                {
                    "Job Title": "Senior React Developer",
                    "Company": "Nebula Labs",
                    "Location": "Berlin, Germany (Remote)",
                    "Salary": "€75,000 - €95,000",
                    "Easy Apply": "Yes",
                    "Status": "Applied",
                },
                {
                    "Job Title": "Frontend Engineer",
                    "Company": "Hyperloop GmbH",
                    "Location": "Munich, Germany",
                    "Salary": "€68,000 - €82,000",
                    "Easy Apply": "Yes",
                    "Status": "Applied",
                },
                {
                    "Job Title": "Full Stack Developer (React/Node)",
                    "Company": "Quantum Soft",
                    "Location": "Hamburg, Germany (Hybrid)",
                    "Salary": "€70,000 - €90,000",
                    "Easy Apply": "No",
                    "Status": "Saved",
                },
                {
                    "Job Title": "React Native Engineer",
                    "Company": "Drift Mobile",
                    "Location": "Remote (EU)",
                    "Salary": "€72,000 - €88,000",
                    "Easy Apply": "Yes",
                    "Status": "Applied",
                },
                {
                    "Job Title": "UI Engineer",
                    "Company": "Aurora Systems",
                    "Location": "Cologne, Germany",
                    "Salary": "€65,000 - €80,000",
                    "Easy Apply": "Yes",
                    "Status": "Applied",
                },
            ]

        # --- Pricing / e-commerce ----------------------------------------------
        elif any(
            k in text for k in ("price", "product", "shop", "ecommerce", "e-commerce", "amazon", "store", "iphone", "buy")
        ):
            columns = ["Product", "Site", "Price", "In Stock", "Checked"]
            rows = [
                {"Product": "iPhone 15 Pro Max 256GB", "Site": "Amazon", "Price": "$1,149.00", "In Stock": "Yes", "Checked": "Just now"},
                {"Product": "iPhone 15 Pro Max 256GB", "Site": "Best Buy", "Price": "$1,199.99", "In Stock": "Yes", "Checked": "Just now"},
                {"Product": "iPhone 15 Pro Max 256GB", "Site": "Apple", "Price": "$1,199.00", "In Stock": "Yes", "Checked": "Just now"},
                {"Product": "iPhone 15 Pro Max 256GB", "Site": "Walmart", "Price": "$1,134.00", "In Stock": "Limited", "Checked": "Just now"},
                {"Product": "iPhone 15 Pro Max 256GB", "Site": "B&H Photo", "Price": "$1,159.00", "In Stock": "Yes", "Checked": "Just now"},
            ]

        # --- Leads / emails / contacts -----------------------------------------
        elif any(k in text for k in ("email", "lead", "contact", "prospect", "outreach", "scrape")):
            columns = ["Name", "Company", "Email", "Source"]
            rows = [
                {"Name": "Sarah Chen", "Company": "BrightWave", "Email": "sarah.chen@brightwave.io", "Source": "LinkedIn"},
                {"Name": "Marcus Reed", "Company": "Coreline Tech", "Email": "m.reed@coreline.tech", "Source": "Company Site"},
                {"Name": "Aisha Khan", "Company": "Pulse Analytics", "Email": "aisha@pulseanalytics.com", "Source": "Crunchbase"},
                {"Name": "Diego Alvarez", "Company": "Northstar Labs", "Email": "diego.alvarez@northstar.dev", "Source": "LinkedIn"},
                {"Name": "Emma Wright", "Company": "Vivid Media", "Email": "emma.wright@vividmedia.co", "Source": "Directory"},
            ]

        # --- Research / summarization ------------------------------------------
        elif any(k in text for k in ("research", "summar", "article", "paper", "news", "product hunt", "ai tool")):
            columns = ["Title", "Source", "Summary", "Score"]
            rows = [
                {"Title": "Claude for Browser Automation", "Source": "Product Hunt", "Summary": "An AI agent that drives the browser from plain-English goals.", "Score": "4.8"},
                {"Title": "AutoFlow", "Source": "Product Hunt", "Summary": "No-code workflow builder for repetitive web tasks.", "Score": "4.6"},
                {"Title": "ScrapeGenius", "Source": "Hacker News", "Summary": "LLM-powered structured data extraction at scale.", "Score": "4.5"},
                {"Title": "AgentDeck", "Source": "Product Hunt", "Summary": "Dashboard to orchestrate fleets of browser agents.", "Score": "4.7"},
            ]

        # --- Generic fallback ---------------------------------------------------
        else:
            columns = ["Field", "Value"]
            rows = [
                {"Field": "Page Title", "Value": "Extracted Document"},
                {"Field": "Items Found", "Value": "42"},
                {"Field": "Primary Heading", "Value": "Welcome"},
                {"Field": "Status", "Value": "OK"},
                {"Field": "Confidence", "Value": "0.96"},
            ]

        return {"columns": columns, "rows": rows}
