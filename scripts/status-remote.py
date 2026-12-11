#!/usr/bin/env python3
"""Runs ON the server (piped over SSH by scripts/status.sh): the server half of the report.

Usage: python3 - <hours> <site host>
Prints counts only: never an email address, never a visitor's address.
Standard library only, so the server needs nothing installed.
"""

import collections
import datetime
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

HOURS = float(sys.argv[1]) if len(sys.argv) > 1 else 24
HOST = sys.argv[2] if len(sys.argv) > 2 else "dnspetition.be"
SINCE = time.time() - HOURS * 3600
CADDY = "dns-rights-caddy-1"
API = "dns-rights-api-production-1"
KEY_FILE = "/opt/dns-rights/.env.status"

try:
    from zoneinfo import ZoneInfo

    ZONE = ZoneInfo("Europe/Brussels")
except Exception:  # no time zone data on the server: fall back to UTC
    ZONE = datetime.timezone.utc


def run(*cmd):
    return subprocess.run(cmd, capture_output=True, text=True, errors="replace")


def title(text):
    print(f"\n== {text}")


def server():
    title("Server")
    load = os.getloadavg()
    disk = shutil.disk_usage("/")
    mem = dict(line.split(":") for line in open("/proc/meminfo").read().splitlines()[:5])
    free_mb = int(mem["MemAvailable"].split()[0]) // 1024
    print(f"load {load[0]:.2f} | disk {disk.used * 100 // disk.total}% used | memory {free_mb} MB free")
    names = run("docker", "ps", "-a", "--format", "{{.Names}}").stdout.split()
    for name in names:
        fmt = "{{.State.Status}} since {{.State.StartedAt}}, restarts {{.RestartCount}}, out of memory {{.State.OOMKilled}}"
        state = run("docker", "inspect", "-f", fmt, name).stdout.strip()
        flag = "ok   " if state.startswith("running") and "memory false" in state else "CHECK"
        print(f"{flag} {name}: {state}")


def monitors():
    title("The server's own check (every five minutes)")
    try:
        state = json.load(open("/opt/dns-rights/monitor/state.json"))
    except (OSError, ValueError):
        print("CHECK no result yet: is the cron job installed? (crontab -l)")
        return
    flag = "FAIL " if state.get("failing") else "ok   "
    what = "failing" if state.get("failing") else "all checks pass"
    mailed = ", alert email sent" if state.get("alerted") else ""
    print(f"{flag} last run {state.get('checked')} (Belgian time): {what}{mailed}")


def access_log():
    """Yields the access-log entries of the period (current file and rotated ones)."""
    cat = 'for f in /data/logs/access*; do case "$f" in *.gz) zcat "$f";; *) cat "$f";; esac; done'
    proc = subprocess.Popen(["docker", "exec", CADDY, "sh", "-c", cat], stdout=subprocess.PIPE, text=True, errors="replace")
    for line in proc.stdout:
        try:
            entry = json.loads(line)
        except ValueError:
            continue
        if entry.get("ts", 0) >= SINCE and entry.get("request", {}).get("host") == HOST:
            yield entry
    proc.wait()


def traffic():
    title(f"Visitors on {HOST}, last {HOURS:g} hours (from the access log)")
    count = collections.Counter()
    hourly = collections.defaultdict(collections.Counter)
    errors = collections.Counter()
    after = collections.Counter()
    durations = []
    for e in access_log():
        r = e["request"]
        uri = r.get("uri", "").split("?")[0]
        status = e.get("status", 0)
        hour = datetime.datetime.fromtimestamp(e["ts"], ZONE).strftime("%d/%m %Hh")
        count["requests"] += 1
        count[f"{status // 100}xx"] += 1
        hourly[hour]["requests"] += 1
        if r.get("method") == "GET" and status == 200 and len(uri) == 4 and uri.endswith("/"):
            count["pages"] += 1
            hourly[hour]["pages"] += 1
        if uri == "/api/subscribe" and r.get("method") == "POST":
            count["forms"] += 1
            hourly[hour]["forms"] += 1
            durations.append(e.get("duration", 0))
            if status != 303:
                errors[f"signup form answered {status}"] += 1
        if "/signup/" in uri and r.get("method") == "GET" and status == 200:
            page = uri.split("/signup/")[1].strip("/")
            after[page] += 1
            if page == "confirmed":
                hourly[hour]["confirmed"] += 1
        if status >= 500:
            errors[f"{status} on {r.get('method')} {uri[:60]}"] += 1
        if e.get("duration", 0) > 2:
            count["slow"] += 1
    if not count:
        print("no requests in this period")
        return
    print(f"{count['requests']} requests, {count['pages']} campaign page views, {count['forms']} signup forms sent")
    print(f"answers: {count['2xx']} ok, {count['3xx']} redirects, {count['4xx']} not found or refused (mostly bots), {count['5xx']} server errors")
    print(f"slower than 2 s: {count['slow']}")
    if durations:
        durations.sort()
        print(f"signup form answer time: median {durations[len(durations) // 2]:.2f} s, slowest {durations[-1]:.2f} s")
    print("pages people reached after the form:")
    for page, n in sorted(after.items(), key=lambda kv: -kv[1]):
        print(f"  {n:5d}  {page}")
    print("FAIL  server errors:" if errors else "ok    no server errors")
    for what, n in errors.most_common(10):
        print(f"  {n:5d}  {what}")
    print("per hour (Belgian time): page views / forms sent / confirmations")
    for hour in sorted(hourly, key=lambda h: (h[3:5], h[:2], h[6:]))[-24:]:
        h = hourly[hour]
        print(f"  {hour}  {h['pages']:5d} / {h['forms']:4d} / {h['confirmed']:4d}")


def signup_outcomes():
    title(f"Signup outcomes, last {HOURS:g} hours (from the API log)")
    log = run("docker", "logs", "--since", f"{int(HOURS * 60)}m", API)
    outcomes = collections.Counter()
    confirmations = collections.Counter()
    provider_errors = collections.Counter()
    proxy_warnings = 0
    for line in (log.stdout + log.stderr).splitlines():
        if line.startswith("[proxy] "):
            proxy_warnings += 1
        elif line.startswith(("[subscribe] provider error:", "[confirm] provider error:")):
            provider_errors[line.split("provider error:", 1)[1].strip()[:120]] += 1
        elif line.startswith("[subscribe] "):
            outcomes[line.split()[1]] += 1
        elif line.startswith("[confirm] "):
            confirmations[line.split()[1]] += 1
    if proxy_warnings:
        print("FAIL  Caddy passed a private client address: visitors share one rate-limit bucket")
        print("      (README, \"Server logs\"; the API says so at most once an hour)")
    if not outcomes and not provider_errors and not confirmations:
        print("no signup attempts logged (the API logs outcomes since the monitoring release)")
        return
    meaning = {
        "ok": "accepted, confirmation email requested",
        "consent": "box not ticked (almost all are the monitors' own tests)",
        "email": "address did not look valid",
        "rate": "too many attempts",
        "origin": "form sent from another site",
        "honeypot": "bot caught by the hidden field",
        "server": "mail provider refused or failed",
    }
    for outcome, n in outcomes.most_common():
        print(f"  {n:5d}  {outcome}: {meaning.get(outcome, '')}")
    clicked = {
        "ok": "link opened, address added to the list",
        "link": "link changed or older than 7 days",
        "server": "the list could not be reached",
    }
    if confirmations:
        print("confirmation links:")
    for outcome, n in confirmations.most_common():
        print(f"  {n:5d}  {outcome}: {clicked.get(outcome, '')}")
    print("FAIL  mail provider errors:" if provider_errors else "ok    no mail provider errors")
    for what, n in provider_errors.most_common(5):
        print(f"  {n:5d}  {what}")


def brevo_get(key, path, **params):
    url = f"https://api.brevo.com/v3{path}"
    if params:
        url += "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"api-key": key, "accept": "application/json"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=20) as res:
                return json.load(res)
        except urllib.error.HTTPError as err:
            # Brevo allows only a few statistics calls per second: wait and try again.
            if err.code != 429 or attempt == 3:
                raise
            time.sleep(2 * (attempt + 1))


def mailbox(address):
    domain = address.rsplit("@", 1)[-1].lower()
    for name, parts in {
        "Proton": ("proton", "pm.me", "simplelogin", "passinbox", "passmail", "slmail", "aleeas"),
        "Gmail": ("gmail", "googlemail"),
        "Microsoft": ("outlook", "hotmail", "live.", "msn."),
        "Apple": ("icloud", "me.com", "mac.com"),
    }.items():
        if any(part in domain for part in parts):
            return name
    return "other"


def brevo():
    title("Confirmation emails (from Brevo)")
    key = None
    if os.path.exists(KEY_FILE):
        for line in open(KEY_FILE):
            if line.startswith("BREVO_STATS_KEY="):
                key = line.split("=", 1)[1].strip()
    if not key:
        print("skip  no status key on the server (README, 'Monitoring')")
        return
    try:
        for plan in brevo_get(key, "/account").get("plan", []):
            unit = "emails" if plan.get("creditsType") == "sendLimit" else plan.get("creditsType", "credits")
            print(f"plan ({plan.get('type')}): {plan.get('credits')} {unit} left")
        start = datetime.datetime.fromtimestamp(SINCE, datetime.timezone.utc).date().isoformat()
        end = datetime.datetime.now(datetime.timezone.utc).date().isoformat()
        report = brevo_get(key, "/smtp/statistics/aggregatedReport", startDate=start, endDate=end)
        sent = report.get("requests", 0)
        print(f"since {start}: {sent} sent, {report.get('delivered', 0)} delivered, {report.get('uniqueClicks', 0)} people clicked")
        refused = collections.Counter()
        reasons = collections.Counter()
        # The report's own totals say which kinds happened; only those are looked up.
        kinds = {"softBounces": "softBounces", "hardBounces": "hardBounces", "blocked": "blocked", "invalid": "invalid", "spam": "spamReports"}
        for kind, total_field in kinds.items():
            if not report.get(total_field):
                continue
            time.sleep(1)
            events = brevo_get(key, "/smtp/statistics/events", startDate=start, endDate=end, event=kind, limit=500).get("events") or []
            for event in events:
                refused[mailbox(event.get("email", ""))] += 1
                reasons[f"{kind}: {' '.join(str(event.get('reason', '')).split())[:80]}"] += 1
        total = sum(refused.values())
        share = f" ({total * 100 // sent}% of sent)" if sent else ""
        print(f"{'CHECK' if total else 'ok   '} refused or bounced: {total}{share}")
        for name, n in refused.most_common():
            print(f"  {n:5d}  {name} mailboxes")
        for reason, n in reasons.most_common(5):
            print(f"  {n:5d}  {reason}")
    except urllib.error.HTTPError as err:
        print(f"FAIL  Brevo answered {err.code}: {err.read().decode(errors='replace')[:200]}")
    except Exception as err:  # network trouble must not hide the rest of the report
        print(f"FAIL  could not reach Brevo: {err}")


for section in (server, monitors, traffic, signup_outcomes, brevo):
    try:
        section()
    except Exception as err:
        print(f"FAIL  {section.__name__}: {err}")
