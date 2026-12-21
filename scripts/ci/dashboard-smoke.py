#!/usr/bin/env python3
"""Verify the built Security Analytics dashboard against its built-in demo data."""

import argparse
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=3039, help="loopback port of the built dashboard")
    parser.add_argument("--chromium", type=Path, help="use this Chromium binary")
    args = parser.parse_args()
    origin = f"http://127.0.0.1:{args.port}"
    demo_api = f"{origin}/api/dashboard/kpis?demo=true"

    def allow_demo_traffic(route):
        request_url = urlsplit(route.request.url)
        on_loopback = request_url.scheme == "http" and request_url.netloc == f"127.0.0.1:{args.port}"
        if route.request.url == demo_api or (on_loopback and not request_url.path.startswith("/api/")):
            route.continue_()
        else:
            route.abort()

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=args.chromium)
        try:
            context = browser.new_context(service_workers="block")
            context.route("**/*", allow_demo_traffic)
            page = context.new_page()
            page.add_init_script("localStorage.setItem('demoMode', 'true')")
            with page.expect_response(demo_api) as response:
                page.goto(origin)
            assert response.value.ok
            data = response.value.json()
            expect(page.get_by_role("heading", name="Security Dashboard")).to_be_visible()
            cards = {
                "Uncommon External Egress": ("uncommonEgress", "/reports/uncommon-egress"),
                "LOLBins with Network Activity": ("lolbinsWithNetwork", "/reports/lolbins"),
                "Unexpected Listeners": ("unexpectedListeners", "/reports/listeners"),
                "Lateral Movement": ("lateralMovement", "/reports/lateral-map"),
            }
            for label, (counter, path) in cards.items():
                value = data[counter]
                assert isinstance(value, int) and value > 0
                card = page.locator(f'a[href="{path}"]:has([data-slot="card"])').filter(has_text=label)
                expect(card).to_be_visible()
                expect(card.get_by_text(str(value), exact=True)).to_be_visible()
        finally:
            browser.close()

    print("Dashboard demo API and all four KPI links passed on loopback.")


if __name__ == "__main__":
    main()
