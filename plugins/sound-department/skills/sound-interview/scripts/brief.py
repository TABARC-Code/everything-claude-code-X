#!/usr/bin/env python3
"""Keep a sound brief (JSON). Standard library only. Commands: init, answer, goal, feedback, next, confirm, show."""
import argparse, datetime, hashlib, json, pathlib, re, sys

# id, needed before a yes, question
QUESTIONS = [
    ("type", True, "What is it: game, app, tool, tabletop companion? Which genre?"),
    ("style", True, "What does it look and feel like? Name two or three reference works and what about each."),
    ("player", True, "Who uses it, where, on what device, and is sound often muted?"),
    ("feeling", True, "What should they feel in the first ten seconds, and at the worst moment?"),
    ("loop", True, "What do they do over and over?"),
    ("states", True, "What changes that they must notice without looking?"),
    ("access", True, "Any hearing, sensory, memory, sight or motor needs to design for?"),
    ("rights", True, "Commercial release? Free assets only? Credits fine? AI-made audio fine?"),
    ("music", False, "Theme or texture? Should anyone hum it?"),
    ("voice", False, "Narrator, barks, efforts, creature noises, or none?"),
    ("build", False, "Engine, platform and download budget?"),
    ("people", False, "Who records, composes and implements?"),
]
BASES = ("stated", "observed", "guess")
STATUS = ("open", "doing", "done", "blocked")

def load(path):
    try:
        return json.loads(pathlib.Path(path).read_text(encoding="utf-8"))
    except (OSError, ValueError) as err:
        sys.exit(f"cannot read brief {path}: {err}")

def save(path, brief):
    pathlib.Path(path).write_text(json.dumps(brief, indent=2) + "\n", encoding="utf-8")

def digest(brief):
    return hashlib.sha256(json.dumps(brief["answers"], sort_keys=True).encode()).hexdigest()[:16]

def confirmed(brief):
    c = brief.get("confirmed")
    if not c:
        return "not confirmed"
    return f"confirmed by {c['by']} on {c['date']}" if c["digest"] == digest(brief) else "STALE: answers changed since the yes"

def next_question(brief):
    a = brief["answers"]
    for qid, needed, ask in QUESTIONS:
        if needed and qid not in a:
            return qid, ask
    for qid, needed, ask in QUESTIONS:
        if needed and a.get(qid, {}).get("basis") == "guess":
            return qid, f"Check this guess with the owner: {a[qid]['value']}"
    if confirmed(brief) != "not confirmed" and not confirmed(brief).startswith("STALE"):
        return None
    for qid, needed, ask in QUESTIONS:
        if not needed and qid not in a:
            return qid, f"(optional) {ask}"
    return None

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    sub = ap.add_subparsers(dest="cmd", required=True)
    def cmd(name):
        p = sub.add_parser(name); p.add_argument("brief"); return p
    p = cmd("init"); p.add_argument("--name", required=True); p.add_argument("--kind", choices=("owner", "agent"), default="owner"); p.add_argument("--respondent", default=""); p.add_argument("--owner", default="")
    p = cmd("answer"); p.add_argument("id", choices=[q[0] for q in QUESTIONS]); p.add_argument("value"); p.add_argument("--basis", choices=BASES, required=True); p.add_argument("--source", default="")
    p = cmd("goal"); p.add_argument("want"); p.add_argument("--done"); p.add_argument("--priority", type=int, choices=range(1, 6)); p.add_argument("--status", choices=STATUS); p.add_argument("--note", default="")
    p = cmd("feedback"); p.add_argument("note"); p.add_argument("--sender", required=True); p.add_argument("--to", required=True)
    cmd("next"); cmd("show")
    p = cmd("confirm"); p.add_argument("--by", required=True); p.add_argument("--words", required=True)
    a = ap.parse_args()

    if a.cmd == "init":
        if a.kind == "agent" and not (a.owner.strip() and a.respondent.strip()):
            sys.exit("an agent interview needs --respondent (the agent) and --owner (the person who can say yes)")
        if a.owner.strip() and a.owner.strip().lower() == a.respondent.strip().lower():
            sys.exit("the owner and the respondent agent cannot be the same")
        path = pathlib.Path(a.brief)
        if path.exists():
            sys.exit(f"{path} already exists; not overwriting")
        path.parent.mkdir(parents=True, exist_ok=True)
        save(path, {"version": 1, "name": a.name, "respondent": {"kind": a.kind, "name": a.respondent}, "owner": a.owner.strip(),
                    "answers": {}, "goals": [], "feedback": [], "confirmed": None})
        print(f"made {path}")
        return
    b = load(a.brief)
    if a.cmd == "answer":
        if a.basis == "observed" and not a.source:
            sys.exit("observed answers need --source (the file you saw it in)")
        if a.basis == "stated" and not a.source:
            sys.exit("stated answers need --source (where the owner said it, such as chat)")
        if not a.value.strip():
            sys.exit("empty answer; leave the gap instead")
        b["answers"][a.id] = {"value": a.value.strip(), "basis": a.basis, "source": a.source}
    elif a.cmd == "goal":
        old = next((g for g in b["goals"] if g["want"] == a.want), None)
        if old is None:
            if not a.done:
                sys.exit("a new goal needs --done (how you will know it is finished)")
            b["goals"].append({"want": a.want, "done_when": a.done, "priority": a.priority or 3, "status": a.status or "open", "note": a.note})
        else:
            old.update({k: v for k, v in (("done_when", a.done), ("priority", a.priority), ("status", a.status), ("note", a.note)) if v})
    elif a.cmd == "feedback":
        b["feedback"].append({"from": a.sender, "to": a.to, "note": a.note})
    elif a.cmd == "next":
        q = next_question(b)
        print(f"{q[0]}: {q[1]}" if q else "no gaps; restate the six lines and get a yes")
        return
    elif a.cmd == "show":
        print(f"{b['name']}: {confirmed(b)}")
        for k, v in b["answers"].items():
            print(f"  {k} [{v['basis']}] {v['value']}")
        for g in sorted(b["goals"], key=lambda g: (g["status"] == "done", g["priority"])):
            print(f"  goal P{g['priority']} {g['status']}: {g['want']} (done when {g['done_when']})")
        for f in b["feedback"]:
            print(f"  {f['from']} to {f['to']}: {f['note']}")
        return
    elif a.cmd == "confirm":
        if a.words.strip().lower().rstrip(".!").split(",")[0].split(" ")[0] != "yes":
            sys.exit("only an explicit yes counts")
        if re.search(r"\b(but|no|not|except|unless|maybe|guess\w*)\b", a.words, re.I):
            sys.exit("that yes has a condition on it; settle it, then ask again")
        if b.get("owner") and a.by.strip().lower() != b["owner"].lower():
            sys.exit(f"only the owner ({b['owner']}) can confirm")
        missing = [q for q, needed, _ in QUESTIONS if needed and b["answers"].get(q, {}).get("basis") in (None, "guess")]
        if missing:
            sys.exit("cannot confirm; still missing or guessed: " + ", ".join(missing))
        b["confirmed"] = {"by": a.by, "words": a.words, "date": datetime.date.today().isoformat(), "digest": digest(b)}
    save(a.brief, b)
    print("saved; " + confirmed(b))

if __name__ == "__main__":
    main()
