#!/usr/bin/env python3
"""Runs ON the server from cron, every five minutes (installed by deploy/remote-deploy.sh).

Runs scripts/check-live.sh against the live site and emails the campaign's contact
address when the checks start failing and when they pass again: one email per change,
nothing while the state stays the same. A second watcher next to GitHub's Monitor
workflow, whose schedule GitHub does not always honour.

It cannot notice the whole server being down or cut off (it runs on it), and its email
goes out through the mail provider, so it cannot report that provider being down.
GitHub's workflow covers those when it runs.

Usage: server-monitor.py            one check (what cron runs)
       server-monitor.py --test     send a test email; changes nothing else
Standard library only. Keeps its state in state.json next to the scripts folder.
For trying it out: MONITOR_SITE=<address> checks another site, MONITOR_DRY_RUN=1 prints
the email instead of sending it.
"""

import datetime
import json
import os
import subprocess
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)  # /opt/dns-rights/monitor
STATE = os.path.join(ROOT, "state.json")
SETTINGS = "/opt/dns-rights/.env.production"
FAILS_BEFORE_ALERT = 2  # ten minutes of failures, so one slow answer is not an alarm


def setting(path, name):
    try:
        for line in open(path):
            if line.startswith(name + "="):
                return line.split("=", 1)[1].strip().strip('"')
    except OSError:
        pass
    return None


def now():
    try:
        from zoneinfo import ZoneInfo

        zone = ZoneInfo("Europe/Brussels")
    except Exception:
        zone = datetime.timezone.utc
    return datetime.datetime.now(zone).strftime("%d/%m/%Y %H:%M")


def send(subject, body):
    if os.environ.get("MONITOR_DRY_RUN"):
        print(f"(dry run) would send: {subject}\n{body}")
        return True
    site = setting(os.path.join(ROOT, "deploy/env/production.env"), "SITE_URL") or ""
    contact = setting(os.path.join(ROOT, "deploy/env/production.env"), "CONTACT_EMAIL")
    key = setting(SETTINGS, "BREVO_API_KEY")
    if not (contact and key):
        print("cannot send: no contact address or mail key")
        return False
    host = site.replace("https://", "") or "site"
    mail = {
        "sender": {"name": f"Monitor {host}", "email": contact},
        "to": [{"email": contact}],
        "subject": f"[{host}] {subject}",
        "textContent": body,
        "tags": ["monitor"],
    }
    req = urllib.request.Request(
        "https://api.brevo.com/v3/smtp/email",
        data=json.dumps(mail).encode(),
        headers={"api-key": key, "content-type": "application/json", "accept": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as res:
            return res.status < 300
    except Exception as err:
        print(f"could not send the email: {err}")
        return False


def main():
    if "--test" in sys.argv:
        ok = send(
            "Test of the server's alert email",
            f"This is a test, sent by hand at {now()} (Belgian time). Nothing is wrong.\n",
        )
        print("test email sent" if ok else "test email NOT sent")
        return 0 if ok else 1

    command = ["sh", os.path.join(HERE, "check-live.sh")]
    if os.environ.get("MONITOR_SITE"):
        command.append(os.environ["MONITOR_SITE"])
    check = subprocess.run(command, capture_output=True, text=True, timeout=240)
    failing = check.returncode != 0
    try:
        state = json.load(open(STATE))
    except (OSError, ValueError):
        state = {}
    streak = state.get("streak", 0) + 1 if failing else 0
    alerted = state.get("alerted", False)

    if failing and streak >= FAILS_BEFORE_ALERT and not alerted:
        alerted = send(
            "The live site check is failing",
            f"The server's own check of the live site failed at {now()} (Belgian time), "
            f"{streak} times in a row.\n\n{check.stdout}\n"
            "You get one more email when all checks pass again.\n",
        )
    elif not failing and alerted:
        send("All checks pass again", f"All checks pass again since {now()} (Belgian time).\n")
        alerted = False

    state = {"checked": now(), "failing": failing, "streak": streak, "alerted": alerted}
    with open(STATE + ".new", "w") as out:
        json.dump(state, out)
    os.replace(STATE + ".new", STATE)
    return 0


if __name__ == "__main__":
    sys.exit(main())
