import json, re

src = open('.spektacular/tmp/forager-full.md').read()

def section(name):
    m = re.search(r'^## ' + re.escape(name) + r'\n(.*?)(?=^<!--|\Z)', src, re.S | re.M)
    return m.group(1).strip()

def checklist(name):
    items = {}
    order = []
    for block in re.split(r'^- \[ \] ', section(name), flags=re.M)[1:]:
        block = re.sub(r'^###.*$', '', block, flags=re.M).strip()
        title = re.match(r'\*\*(.+?)\*\*', block).group(1)
        detail = '\n'.join(l.strip() for l in block.split('\n')[1:] if l.strip())
        items[title] = '**' + title + '**\n' + detail
        order.append(title)
    return items, order

def bullets(name):
    out = []
    cur = None
    for line in section(name).split('\n'):
        if line.startswith('- '):
            if cur is not None:
                out.append(cur)
            cur = line[2:]
        elif line.strip() and cur is not None:
            cur += '\n' + line
    if cur is not None:
        out.append(cur)
    return out

REQ, req_order = checklist('Requirements')
AC, ac_order = checklist('Acceptance Criteria')
CON = bullets('Constraints')
TA = bullets('Technical Approach')
SM = bullets('Success Metrics')
NG = bullets('Non-Goals')
EPIC_OVERVIEW_BASE = section('Overview')

def pick(lst, prefix):
    hits = [x for x in lst if x.startswith(prefix)]
    assert len(hits) == 1, (prefix, len(hits))
    return hits[0]

# constraints
c = {k: pick(CON, p) for k, p in {
    'cred': 'Provider credentials', 'limits': 'Forager must respect the limits', 'stuck': 'Suspending or quitting',
    'profiles': 'Forager must use the same profiles', 'fork': 'Forager must not fork', 'iso': 'Forager must not weaken',
    'a11y': 'Forager must support keyboard-only', 'repo': 'Forager lives in its own repository', 'first': 'The first release supports Linux only',
    'flatpak': 'On Linux, Forager ships as a Flatpak', 'desktops': 'The reference Linux desktops', 'image': "Forager's build and tests",
    'design': 'Forager is built to the decisions'}.items()}
G = [c[k] for k in ['cred', 'limits', 'stuck', 'profiles', 'fork', 'iso', 'a11y', 'repo', 'image', 'design']]
LINUX = [c['flatpak'], c['desktops']]

t = {k: pick(TA, p) for k, p in {
    'service': '**Background service and window', 'hivectl': '**Reach hive through hivectl', 'pause': '**Pause is a freeze',
    'budget': '**Budgets by how', 'version': '**Version handling', 'toolkit': '**Toolkit', 'flatpak': '**Flatpak feasibility',
    'signin': '**Sign-in.**', 'testing': '**Testing in three layers', 'hive': '**Hive changes this depends on', 'risks': '**Known risks'}.items()}

# hive changes list for the first spec: drop the "later" line, add hub description
hive_lines = t['hive'].split('\n')
core_hive = '\n'.join(l for l in hive_lines if not l.strip().startswith('- later:'))
def hive_change(*items):
    return '**Hive changes this depends on** (detail in the linked design document):\n' + '\n'.join('  - ' + i for i in items)

m = {k: pick(SM, p) for k, p in {
    'usability': 'In moderated tests', 'limits': 'Zero tasks started', 'stranded': 'Zero tasks left held',
    'tokens': 'Zero tokens or keys', 'a11y': 'Every release passes', 'adoption': 'Within three months'}.items()}

NG_ALL = NG
NG_NO_LINUX = [x for x in NG if not x.startswith('Other Linux packages')]

def R(*titles):
    return [REQ[x] for x in titles]
def A(*titles):
    return [AC[x] for x in titles]

# Spec 1 adjustment: working hours belongs to spec 3, so it is not a cause testable in spec 1
idle = AC['Idle always has a reason'].replace(', outside working hours,', ',')
assert idle != AC['Idle always has a reason']
AC['Idle always has a reason'] = idle

core_reqs = ['First run without a terminal', 'GitHub sign-in', 'Consent before work starts', 'AI tool sign-in',
             'Hive requirements shown up front', 'Join a hive', 'Keeps working with the window closed', 'Start at login',
             'State at a glance', 'Isolation is visible', 'Simple View', 'Why nothing is running', 'Pause and resume',
             'No new tasks', 'Paused tasks are not held too long', 'Quitting', 'Quota reserve', 'No unmeasured spending',
             'Expired login notification', "Works alongside hive's command-line and terminal tools", 'Hive version differences',
             'Linux install', 'Sandbox permissions explained', 'Claude Code', 'Keyboard and screen reader']
core_acs = ['First run reaches a running task with no terminal', 'Each missing prerequisite is named with a fix',
            'Existing GitHub sign-in is reused', 'No task starts without consent', 'AI tool sign-in state is shown and fixable',
            'Hive rules shown before starting', 'Browse and join', 'Work survives closing the window',
            'Start at login is the tester\'s choice', 'State is visible with and without a tray', 'Isolation is shown',
            'Simple View shows the current task', 'Idle always has a reason', 'Pause freezes and resume continues',
            'No new tasks lets the current task finish', 'Long pauses hand the task back', 'Quitting never strands work',
            'Quota reserve stops new work', 'Unmeasurable budget means no work', 'Expired login notifies',
            "Changes are shared with hive's tools", 'Old, partial and newer hives handled', 'Linux install without a terminal',
            'Permissions are listed with reasons', 'Claude Code works end to end', 'Keyboard-only and screen reader pass']

hub_desc = '  - a short description of each hive, and how much open work it has, in the hub\'s listing;'
core_hive = core_hive.replace("  - a short description of each hive, and its model rules, in the hub's listing;\n", '')
core_hive = core_hive.replace('  - hive recording which client', hub_desc + '\n  - hive recording which client')
assert hub_desc in core_hive

specs = []
specs.append({'name': '20261216171142-5c47cf1c-forager', 'depends_on': [], 'body': {
    'overview': "The first, smallest useful version of Forager. On Linux, a contributor installs Forager, signs in, joins one hive and lends Claude Code to it through one relay (a background worker that takes tasks from a hive) that keeps working when the window is closed. Without a terminal, they can see what it is doing and why it is idle, pause it, or let the current task finish and take nothing new, and Forager never spends past the quota reserve they set.",
    'requirements': R(*core_reqs), 'acceptance_criteria': A(*core_acs),
    'constraints': G[:8] + [c['first']] + LINUX + G[8:],
    'technical_approach': [t['service'], t['hivectl'], t['pause'], t['budget'], t['version'], t['toolkit'], t['flatpak'], t['signin'], t['testing'], core_hive, t['risks']],
    'success_metrics': [m['usability'], m['limits'], m['stranded'], m['tokens'], m['a11y'], m['adoption']],
    'non_goals': NG_ALL}})

def new(title, scope, overview, reqs, acs, deps, ta, sm, linux=True, extra_con=None):
    con = G + (LINUX if linux else []) + (extra_con or [])
    specs.append({'title': title, 'scope': scope, 'depends_on': deps, 'body': {
        'overview': overview, 'requirements': R(*reqs), 'acceptance_criteria': [AC[x] if x in AC else x for x in acs],
        'constraints': con, 'technical_approach': ta, 'success_metrics': sm,
        'non_goals': NG_ALL if linux else NG_NO_LINUX}})

CORE = '20261216171142-5c47cf1c-forager'

new('forager-several-hives', 'Leave a hive, choose its repositories, and share work between several hives.',
    "Lets a Forager contributor work for more than one hive: join several hives on a hub with one sign-in, choose which repositories of each hive they work on, give each hive a share of their work, and leave a hive cleanly.",
    ['Leave a hive', 'Choose repositories', 'Several hives'],
    ['Leave a hive', 'Repository choice is respected', 'Work is shared between hives', "One GitHub sign-in serves a hub's hives"],
    [CORE], [t['hivectl'], t['testing']], [m['stranded'], m['a11y']])

new('forager-working-hours-and-relay-limits', 'Working hours, idle and battery rules, several relays, and per-hive overrides of these preferences.',
    "Gives Forager contributors BOINC-style control over when and how much Forager works: the days and hours it may work, only when the computer is idle, not on battery, how many relays run at once, and preferences set once for all hives with per-hive overrides.",
    ['Working hours', 'Idle and battery', 'Several relays', 'Global settings with per-hive overrides'],
    ['Working hours are respected', 'Idle and battery settings are respected', 'Several relays up to a limit', 'Per-hive override wins'],
    [CORE, 'forager-several-hives'], [t['service'], t['testing']], [m['limits'], m['a11y']])

new('forager-snooze-and-fine-grained-controls', 'Snooze for an hour, and pause, resume, snooze or stop taking work for one hive or one task.',
    "Adds BOINC's finer controls to Forager: snooze everything for an hour, and apply pause, resume, snooze and \"no new tasks\" to a single hive or a single task while the rest keeps working.",
    ['Snooze', 'Per-hive and per-task controls'],
    ['Snooze lasts one hour', 'Controls per hive and per task'],
    ['forager-several-hives', 'forager-working-hours-and-relay-limits'],
    [t['pause'], hive_change("a hive-set maximum hold for paused tasks of at least 60 minutes, so a one-hour snooze does not force a hand-back;")],
    [m['stranded'], m['a11y']])

new('forager-advanced-view-and-statistics', 'Advanced View with hives, tasks, relays, statistics and event log tabs.',
    "Gives Forager contributors who want detail an Advanced View alongside the Simple View, with tabs for hives, tasks, relays, statistics and the event log, so they can see the history of what their relays did and their tasks, pull requests, trust tier (the level of trust a hive has given them) and standing.",
    ['Advanced View', 'Event log', 'Statistics'],
    ['Advanced View tabs', 'Event log shows relay history', 'Statistics match the hive'],
    [CORE], [t['hivectl'], hive_change('statistics readable with contributor credentials;')], [m['tokens'], m['a11y']])

new('forager-task-needs-you-notifications', 'Desktop notifications when a task is waiting on the contributor for a question or a review.',
    "Tells Forager contributors when one of their tasks is waiting on them, for a question or a review, with what is needed and how to act on it, so a task never sits stuck because nobody noticed.",
    ['Task needs you notifications'], ['Question or review notifies'],
    [CORE], [t['hivectl'], t['testing']], [m['a11y']])

new('forager-spending-caps-and-local-models', 'Daily and monthly spending caps for pay-per-use AI tools, and contributing with local models where hives accept them.',
    "Extends Forager's limits beyond subscription quota: contributors who pay per use can cap their spending per day and per month, and contributors with capable hardware can lend a local model to hives whose model rules accept it.",
    ['Spending cap', 'Local models'], ['Spending caps stop new work', 'Local models only where accepted'],
    [CORE], [t['budget']], [m['limits'], m['a11y']])

new('forager-more-ai-tools', 'Contribute with Codex, Gemini, Kiro and agy, the other AI tools whose quota Forager can measure.',
    "Lets Forager contributors lend AI tools other than Claude Code: Codex, Gemini, Kiro and agy, the tools whose remaining quota hive can read, each with the same sign-in, hive-rule checks and expired-login handling as Claude Code.",
    ['More AI tools'], ['Each additional AI tool works end to end'],
    [CORE], ["**Follow the Claude Code pattern.** Each tool gets the same sign-in without a terminal, hive rules shown before starting, and expired-login notice that the first spec gives Claude Code; these are the tools hive can read quota for.", t['budget']],
    [m['limits'], m['tokens']])

new('forager-macos', 'Forager on macOS, installed and opened without bypassing security warnings.',
    "Brings Forager to macOS once hivecommons has an Apple Developer ID, so Mac users can install and open it without overriding a security warning and use everything the Linux release offers.",
    ['macOS'],
    ['macOS without security bypass',
     "**Core behaviour on macOS**\nOn a supported Mac, the first-run, pause and quitting criteria of the Forager core spec pass."],
    [CORE], ["**Notarized builds and the Homebrew cask.** Sign and notarize builds with the Apple Developer ID, and ship them through the hivecommons Homebrew tap, which already carries quorum-companion as a cask.", t['toolkit']],
    ["In moderated tests on macOS with people who do not use a terminal day to day, at least 9 of 10 get from a fresh install to a running task with no terminal and no outside help, in a median of 15 minutes or less.", m['a11y']],
    linux=False, extra_con=['macOS support follows only once hivecommons has an Apple Developer ID.'])

new('forager-windows', 'Forager on Windows.',
    "Brings Forager to Windows, so Windows users can install it, run it and contribute with the same behaviour the Linux release offers.",
    ['Windows'],
    ['Windows install',
     "**Core behaviour on Windows**\nOn a supported Windows version, the first-run, pause and quitting criteria of the Forager core spec pass."],
    [CORE], [hive_change('hivectl on Windows (its file locking and signalling are Unix-only today);'), t['toolkit']],
    ["In moderated tests on Windows with people who do not use a terminal day to day, at least 9 of 10 get from a fresh install to a running task with no terminal and no outside help, in a median of 15 minutes or less.", m['a11y']],
    linux=False)

# every requirement and criterion used exactly once
used_r = [x.split('\n')[0] for s in specs for x in s['body']['requirements']]
used_a = [x.split('\n')[0] for s in specs for x in s['body']['acceptance_criteria']]
assert sorted(used_r) == sorted('**' + x + '**' for x in req_order), set('**'+x+'**' for x in req_order) ^ set(used_r)
extra = ['**Core behaviour on macOS**', '**Core behaviour on Windows**']
assert sorted(used_a) == sorted(['**' + x + '**' for x in ac_order] + extra), set(['**'+x+'**' for x in ac_order]+extra) ^ set(used_a)

epic_overview = EPIC_OVERVIEW_BASE + """

The epic delivers Forager in independently useful steps. The first spec is the smallest useful version: join one hive, run one relay in the background on Linux, see what it is doing, and pause it. Later specs add several hives, scheduling and limits, finer controls, an Advanced View with statistics, notifications, spending caps and local models, more AI tools, macOS and Windows.

Every spec is built to the decisions in the `design` design source at `forager/decisions-and-research.md`.

### Hive changes needed

Forager does not copy or fork hive's code: what it needs from hive is proposed to hive. The full list, with the reason for each and the spec that needs it, is the "Hive changes Forager depends on" table in `forager/decisions-and-research.md`. Later specs must check it and update it.

### Later and open questions

- Managing Forager on another machine from this one's window (a remote Manager, as BOINC allows).
- Other Linux packages, such as .rpm or .deb.
- Whether Flathub accepts the permissions Forager needs, or a hivecommons-hosted Flatpak repository is used.
- When hivecommons can obtain an Apple Developer ID (needed before the macOS spec ships).
- Whether the Linux web view passes the Orca screen-reader gate (the first spec's plan decides; a different toolkit affects every spec).
- Whether the AI provider's connection survives a long pause, so resume may need the agent to retry.
"""

out = {'spec': CORE, 'overview': epic_overview, 'specs': specs}
json.dump(out, open('.spektacular/tmp/epic_split.json', 'w'), indent=1, ensure_ascii=False)
for s in specs:
    b = s['body']
    print(s.get('name') or s['title'], len(b['requirements']), len(b['acceptance_criteria']), len(json.dumps(b, ensure_ascii=False).encode()))
