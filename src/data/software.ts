export type DiagramNode = { id: string; label: string; sub?: string; col: number; row: number; note: string }
export type Diagram = { cols: number; rows: number; nodes: DiagramNode[]; edges: [string, string, string?][] }
export type Project = {
  id: string
  title: string
  repoName?: string
  line: string
  description: string
  repo: string
  live?: string
  video: boolean
  cover: string
  shots: { src: string; caption: string }[]
  problem: string
  solution: string
  features: [string, string][]
  challenges: [string, string][]
  proof?: [string, string][]
  mine: string
  stack: string[]
  diagram: Diagram
  data: string
}

const m = (n: string) => `media/software/${n}.webp`
const gh = (n: string) => `https://github.com/katrine-daniel/${n}`
const live = (n: string) => `https://katrine-daniel.github.io/${n}/`

/** 3D artwork made for this site. The real interface is in `cover` and `shots`. */
export const art = (id: string) => `media/stills/art-${id}.webp`

export const software: Project[] = [
  {
    id: 'fraudshield', title: 'FraudShield', repo: gh('FraudShield'), live: live('FraudShield'), video: true, cover: m('fraudshield-cover'),
    line: 'Card payments scored in under a millisecond, with a reason for every decision.',
    description: 'A real-time fraud detection system that allows, reviews or blocks each payment, explains why, and replaces its own model when fraud changes.',
    problem: 'Fraudsters change tactics. A model that was accurate last month quietly starts missing new attacks, and an unexplained score gives an analyst nothing to work with.',
    solution: 'Every payment is scored by gradient-boosted trees and rules, and comes back with its main reasons. The system watches for drift, trains a challenger, tests it in shadow mode, then rolls it out in steps. A worse model is rejected.',
    features: [
      ['Live scoring', 'A stream of simulated payments, with blocked and reviewed counts updating as they arrive.'],
      ['Explanations', 'Per-feature contributions that add up exactly to the model score.'],
      ['Review queue', 'Analysts mark payments as fraud or genuine, and those answers train the next model.'],
      ['Rule editor', 'Rules can be backtested on the last 10,000 payments before going live.'],
      ['Staged rollout', 'Shadow, then 10%, 50% and 100% of traffic, with rollback at any time.'],
    ],
    challenges: [
      ['Recall per payment hid new fraud', 'A burst of 12 small test payments drowned out one large theft. Measuring per compromised card fixed it.'],
      ['The model learned the clock', 'With hour of day as a feature, a retrained model learned when the attack ran, not what it looked like. Time is now context only.'],
      ['The newest data was held out', 'A time-ordered split kept the new pattern out of training. Retraining now evaluates on the split, then refits on everything.'],
    ],
    proof: [['0.65 ms', 'p99 decision latency in the project benchmark'], ['~1,750/s', 'payments on one CPU thread, including database writes'], ['24', 'tests, including a full drift-to-rollback run']],
    mine: 'Solo project: the simulator, feature store, model pipeline, rules engine, API, dashboard and the in-browser demo.',
    stack: ['Python', 'scikit-learn', 'FastAPI', 'SQLite', 'JavaScript', 'Docker'],
    data: 'All payments are simulated. No real cards, money or people are involved.',
    diagram: {
      cols: 5, rows: 3,
      nodes: [
        { id: 'sim', label: 'Simulator', sub: '20,000 cards', col: 0, row: 1, note: 'Generates fictional payments, including fraud patterns and a new-pattern switch.' },
        { id: 'fs', label: 'Feature store', sub: 'per-card history', col: 1, row: 1, note: 'The same code serves training and live scoring, so features never differ between them.' },
        { id: 'live', label: 'Live model', col: 2, row: 0, note: 'Boosted trees exported to JSON and scored by a small tree walker.' },
        { id: 'rules', label: 'Rules', col: 2, row: 1, note: 'Can force allow, review or block. Shadow rules are recorded but never decide.' },
        { id: 'chal', label: 'Challenger', sub: 'shadow, canary', col: 2, row: 2, note: 'Must catch at least as many attacks as the live model, on the same payments, to move up.' },
        { id: 'dec', label: 'Decision', sub: 'with reasons', col: 3, row: 1, note: 'A score of 80 or more is blocked. 45 or more goes to a person.' },
        { id: 'db', label: 'Outcomes', sub: 'reviews, chargebacks', col: 4, row: 1, note: 'Labels arrive late, as they do in real life, and feed monitoring.' },
        { id: 'mon', label: 'Monitoring', sub: 'drift tests', col: 4, row: 2, note: 'Watches feature drift and the share of attacks caught. Drift triggers a retrain.' },
      ],
      edges: [['sim', 'fs'], ['fs', 'live'], ['fs', 'rules'], ['fs', 'chal'], ['live', 'dec'], ['rules', 'dec'], ['chal', 'dec', 'canary'], ['dec', 'db'], ['db', 'mon'], ['mon', 'chal', 'retrain']],
    },
    shots: [{ src: m('fraudshield-live'), caption: 'Live payment stream' }, { src: m('fraudshield-payments'), caption: 'Every scored payment' }, { src: m('fraudshield-monitoring'), caption: 'Drift monitoring' }, { src: m('fraudshield-rules'), caption: 'Rules' }, { src: m('fraudshield-models'), caption: 'Model rollout' }],
  },
  {
    id: 'stockpulse', title: 'StockPulse', repo: gh('stockpulse'), live: live('stockpulse'), video: true, cover: m('stockpulse-shop'),
    line: 'Know it is in stock before you go.',
    description: 'A retail stock app that shows which nearby stores have a product, lets shoppers hold it for pickup, and gives retailers one view of every shelf.',
    problem: 'Shoppers travel to a store and find the shelf empty. The store loses the sale and often never learns it happened.',
    solution: 'Live stock by store with pickup reservations that cannot oversell, a retailer dashboard, and a simulator that estimates what stockouts cost.',
    features: [
      ['Forgiving search', 'Hindi and English names, one-letter typos and "did you mean" suggestions.'],
      ['Pickup holds', 'Reserve at a store, get a code and a two-hour countdown.'],
      ['Live updates', 'Stock changes reach open browsers through Server-Sent Events.'],
      ['Retailer roles', 'An admin sees every store. A retailer sees only their own.'],
      ['Works offline', 'If the API is unreachable, the site switches to a local demo and says so.'],
    ],
    challenges: [
      ['Two people, one last item', 'Each reservation is a single conditional update inside a transaction, so it takes all its units or none.'],
      ['Retries on a bad connection', 'Every reservation needs an idempotency key, and a retry gets the first answer back.'],
      ['Two databases, one codebase', 'SQLite locally and PostgreSQL in production share one small interface, and the same tests run on both.'],
    ],
    proof: [['500 → 50', 'simultaneous requests for 50 units: exactly 50 succeed'], ['176', 'automated tests'], ['2', 'databases covered by the same suite']],
    mine: 'Solo project: the shopper and retailer apps, the API, both database adapters, search, tests and deployment.',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Fastify', 'PostgreSQL', 'SQLite', 'Vitest'],
    data: 'Stores, products and stock are sample data. Nothing is connected to a real retailer.',
    diagram: {
      cols: 4, rows: 3,
      nodes: [
        { id: 'ui', label: 'React app', sub: 'GitHub Pages', col: 0, row: 1, note: 'The shopper and retailer interface. Falls back to a local demo when the API is away.' },
        { id: 'api', label: 'Fastify API', sub: 'validated REST', col: 1, row: 1, note: 'JSON-schema validation, rate limits, signed tokens and strict security headers.' },
        { id: 'sse', label: 'Live events', sub: 'SSE', col: 1, row: 0, note: 'Pushes stock changes, reservations and alerts to every open browser.' },
        { id: 'svc', label: 'Services', sub: 'reservations, alerts', col: 2, row: 1, note: 'Where a reservation becomes one conditional UPDATE inside a transaction.' },
        { id: 'logic', label: 'Shared rules', sub: 'one module', col: 2, row: 2, note: 'Analytics, restock and freshness rules, used by both the API and the offline demo.' },
        { id: 'db', label: 'Database', sub: 'PostgreSQL / SQLite', col: 3, row: 1, note: 'A CHECK constraint means stock can never go below zero, whatever the code does.' },
      ],
      edges: [['ui', 'api', 'REST'], ['api', 'svc'], ['svc', 'db'], ['svc', 'logic'], ['api', 'sse'], ['sse', 'ui', 'push']],
    },
    shots: [{ src: m('stockpulse-shop'), caption: 'Shopper home' }, { src: m('stockpulse-product'), caption: 'Stock by store' }, { src: m('stockpulse-stores'), caption: 'Stores and map' }, { src: m('stockpulse-simulator'), caption: 'Stockout simulator' }],
  },
  {
    id: 'operaflow', title: 'OPERAFlow', repo: gh('OPERAFlow'), live: live('OPERAFlow'), video: true, cover: m('operaflow-dashboard'),
    line: 'One system for bookings, supplier emails, daily reports and site testing.',
    description: 'A travel operations platform that replaces spreadsheets and manual chasing with one registry, automated follow-ups, scheduled reports and browser tests.',
    problem: 'Bookings arrive from websites, B2B portals, hotels and emails. Teams track them in spreadsheets, chase suppliers by hand and rebuild the same report every morning.',
    solution: 'A single booking registry with automatic reconciliation, supplier follow-ups that wait for approval, scheduled Excel and PDF reports, and Playwright journeys against a sandbox booking site.',
    features: [
      ['Unified registry', 'Signed webhooks, API, CSV and Excel imports, and manual entry, with duplicate detection.'],
      ['Supplier follow-ups', 'Replies are classified and follow-ups drafted for review in business hours.'],
      ['Daily reports', 'Timezone-aware Excel and PDF reports with delivery history and retries.'],
      ['Booking-site tests', 'Search, book and pay journeys with a screenshot when one fails.'],
      ['Append-only audit log', 'A database trigger stops anyone from editing history.'],
    ],
    challenges: [
      ['Automation that must not do harm', 'Test runs only book on sandbox hosts with test cards, and follow-ups never go to unrelated recipients.'],
      ['Two people, one booking', 'Optimistic locking stops one edit from silently overwriting another.'],
      ['Missing prices', 'Margin is calculated and never stored. If a price or cost is missing it stays blank instead of guessing.'],
    ],
    proof: [['139', 'unit and integration tests, on real PostgreSQL'], ['9', 'end-to-end browser tests'], ['29', 'database tables across four modules']],
    mine: 'Solo project: the API, worker, web app, database design, tests and the browser demo.',
    stack: ['Next.js', 'React', 'TypeScript', 'NestJS', 'Node.js', 'PostgreSQL', 'Prisma', 'Redis', 'Playwright', 'Tailwind CSS'],
    data: 'The demo uses fictional bookings. It has not been connected to live mailboxes or a live booking site.',
    diagram: {
      cols: 4, rows: 3,
      nodes: [
        { id: 'web', label: 'Next.js web', sub: 'operations team', col: 0, row: 0, note: 'A permission-aware interface for admins, managers, staff and QA.' },
        { id: 'site', label: 'Booking site', sub: 'signed webhook', col: 0, row: 2, note: 'Events are signed, checked against a five-minute replay window, and safe to resend.' },
        { id: 'api', label: 'NestJS API', sub: 'roles, audit', col: 1, row: 1, note: 'Sessions, role checks, encryption for stored secrets, and an audit entry for every change.' },
        { id: 'pg', label: 'PostgreSQL', sub: 'Prisma', col: 2, row: 0, note: 'CHECK constraints and an append-only audit trigger guard the data.' },
        { id: 'redis', label: 'Redis', sub: 'job queue', col: 2, row: 1, note: 'Holds jobs for the background worker.' },
        { id: 'worker', label: 'Worker', sub: 'BullMQ', col: 2, row: 2, note: 'Runs follow-ups, reports and browser tests away from the API.' },
        { id: 'mail', label: 'Mail & reports', sub: 'SMTP, Teams, Slack', col: 3, row: 1, note: 'Drafted follow-ups and scheduled reports go out from here.' },
        { id: 'pw', label: 'Playwright', sub: 'sandbox only', col: 3, row: 2, note: 'Drives a real browser through booking journeys, never on a live host.' },
      ],
      edges: [['web', 'api'], ['site', 'api'], ['api', 'pg'], ['api', 'redis'], ['redis', 'worker'], ['worker', 'mail'], ['worker', 'pw']],
    },
    shots: [{ src: m('operaflow-dashboard'), caption: 'Operations overview' }, { src: m('operaflow-bookings'), caption: 'Booking registry' }, { src: m('operaflow-reconciliation'), caption: 'Reconciliation' }, { src: m('operaflow-followups'), caption: 'Supplier follow-ups' }, { src: m('operaflow-tests'), caption: 'Booking-site tests' }],
  },
  {
    id: 'talentnest', title: 'TalentNest', repoName: 'now PeopleOS', repo: gh('TalentNest'), live: live('TalentNest'), video: true, cover: m('peopleos-workspace'),
    line: 'HR work in one queue, with permissions checked at every step.',
    description: 'An HR operations platform for records, requests, leave, onboarding, policies and analytics. It began as a recruitment app called TalentNest and is now PeopleOS.',
    problem: 'HR work is spread over inboxes, spreadsheets and memory. Approvals stall, and sensitive details are easy to show to the wrong person.',
    solution: 'One inbox built live from the real records, so approving an item changes the record itself. Business rules sit apart from the interface, and database policies back them up.',
    features: [
      ['HR inbox', 'Approvals, reviews, tasks and acknowledgements in one list, with snooze and filters.'],
      ['Leave', 'Balances from schedules, holidays and carry-over, checked again at approval.'],
      ['Automation', 'Triggers, conditions and actions, with a dry run on a real record first.'],
      ['Policy assistant', 'Answers cite the policy, section and version, or say that nothing was found.'],
      ['Private analytics', 'Leave figures for groups under three people are hidden.'],
    ],
    challenges: [
      ['Same rules, two backends', 'Rules are plain TypeScript, so they behave the same on browser storage and on Supabase.'],
      ['Proving who can see what', 'Row-level security is tested by running the migrations as different users.'],
      ['Automation that repeats itself', 'Each rule runs once per record, with retries and an execution log.'],
    ],
    mine: 'Solo project: the domain rules, interface, database policies, automation and tests.',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'Vitest', 'Playwright'],
    data: 'The demo workspace is fictional and stays in your browser.',
    diagram: {
      cols: 4, rows: 3,
      nodes: [
        { id: 'feat', label: 'Features', sub: 'pages', col: 0, row: 1, note: 'One folder per module. Pages read data but only change it through services.' },
        { id: 'svc', label: 'Services', sub: 'permission checks', col: 1, row: 1, note: 'Every change passes a permission check here before it touches data.' },
        { id: 'dom', label: 'Domain', sub: 'pure rules', col: 1, row: 0, note: 'Leave, approvals, targets and automation as plain TypeScript, tested without the UI.' },
        { id: 'store', label: 'Store', sub: 'observable', col: 2, row: 1, note: 'Keeps pages up to date, whichever driver sits underneath.' },
        { id: 'demo', label: 'Demo driver', sub: 'this browser', col: 3, row: 0, note: 'Runs the public demo with no server at all.' },
        { id: 'supa', label: 'Supabase', sub: 'Postgres, RLS', col: 3, row: 2, note: 'Row-level security repeats the permission rules inside the database.' },
      ],
      edges: [['feat', 'svc'], ['svc', 'dom'], ['svc', 'store'], ['store', 'demo'], ['store', 'supa']],
    },
    shots: [{ src: m('peopleos-workspace'), caption: 'My Workspace' }, { src: m('peopleos-inbox'), caption: 'HR inbox' }, { src: m('peopleos-people'), caption: 'People directory' }, { src: m('peopleos-leave'), caption: 'Leave' }, { src: m('peopleos-analytics'), caption: 'Workforce analytics' }],
  },
  {
    id: 'tallyo', title: 'Tallyo', repo: gh('tallyo'), live: live('tallyo'), video: true, cover: m('tallyo-dashboard'),
    line: 'Double-entry accounting that runs entirely in the browser.',
    description: 'Small-business accounting for UK companies, with invoices, banking, VAT, payroll and reports, and no server behind it.',
    problem: 'Accounting software hides its workings. It is hard to see how an invoice becomes a line on the balance sheet.',
    solution: 'One function writes to the ledger, and every report is calculated from its lines. Any figure can be opened down to the journal behind it.',
    features: [
      ['Real double entry', 'Unbalanced journals are rejected, and posted ones cannot be edited.'],
      ['Reconciliation', 'Import a statement, match, split and undo, with rules for repeat items.'],
      ['VAT return', 'Boxes 1 to 9 with the transactions behind each. Filing is simulated.'],
      ['Five roles', 'Owner, accountant, bookkeeper, sales and read-only.'],
    ],
    challenges: [
      ['Pennies that do not vanish', 'Money is stored as whole pence, and VAT is rounded per line.'],
      ['Corrections without erasing', 'Voids, amendments and undo all post reversing journals.'],
      ['A believable demo', 'The demo year is replayed month by month through the same code as real entries.'],
    ],
    mine: 'Solo project: the ledger engine, services, interface, demo generator and tests.',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'IndexedDB', 'Vitest', 'Playwright'],
    data: 'The company and its figures are fictional. There are no bank or HMRC connections.',
    diagram: {
      cols: 4, rows: 3,
      nodes: [
        { id: 'ui', label: 'Pages', sub: 'five roles', col: 0, row: 1, note: 'A permissions matrix decides what each role can see and do.' },
        { id: 'svc', label: 'Services', sub: 'documents, bank, VAT', col: 1, row: 1, note: 'Each one runs inside a database transaction.' },
        { id: 'prov', label: 'Providers', sub: 'demo only', col: 1, row: 2, note: 'Bank feeds, filing and email sit behind interfaces, with demo versions only.' },
        { id: 'post', label: 'postJournal', sub: 'the only writer', col: 2, row: 1, note: 'Validates, numbers, writes and audits. Nothing else can touch the ledger.' },
        { id: 'db', label: 'IndexedDB', sub: 'one per company', col: 3, row: 1, note: 'Posted journals are immutable at this layer.' },
        { id: 'rep', label: 'Reports', sub: 'pure functions', col: 2, row: 0, note: 'Turn journal lines into statements. No balance is ever stored.' },
      ],
      edges: [['ui', 'svc'], ['svc', 'post'], ['post', 'db'], ['db', 'rep'], ['rep', 'ui'], ['prov', 'svc']],
    },
    shots: [{ src: m('tallyo-dashboard'), caption: 'Dashboard' }, { src: m('tallyo-invoices'), caption: 'Invoices' }, { src: m('tallyo-bank'), caption: 'Bank accounts' }, { src: m('tallyo-reports'), caption: 'Reports' }, { src: m('tallyo-vat'), caption: 'VAT' }],
  },
  {
    id: 'ledgerdesk', title: 'LedgerDesk UK', repo: gh('ledgerdesk-uk'), live: live('ledgerdesk-uk'), video: true, cover: m('ledgerdesk-dashboard'),
    line: 'A desktop app for learning UK bookkeeping by doing it.',
    description: 'Windows practice software with ledgers, VAT, banking, payroll and accountant tools, plus tasks that are checked against your own entries.',
    problem: 'Bookkeeping is taught on paper, then met for the first time inside complex commercial software.',
    solution: 'A full practice company with empty books, a beginner mode that explains each term, and tasks that check what you posted. The same screens also run as a web demo.',
    features: [
      ['Practice mode', 'Tasks are checked against the entries you actually made.'],
      ['Beginner mode', 'Explanations and a glossary beside the real screens.'],
      ['VAT schemes', 'Standard, cash and flat rate returns.'],
      ['Year-end tools', 'Fixed assets, accruals, prepayments, budgets and closing.'],
    ],
    challenges: [
      ['A safe desktop app', 'The interface is sandboxed and reaches the system through one whitelisted, validated channel.'],
      ['Dates that drift', 'Accounting dates are plain strings, so a clock change never moves a transaction.'],
      ['Locked means locked', 'Nothing can be posted, reversed or allocated into a closed period.'],
    ],
    mine: 'Solo project: the desktop shell, database, ledger engine, interface and web demo.',
    stack: ['Electron', 'React', 'TypeScript', 'SQLite', 'Prisma'],
    data: 'Training software with fictional data. Not for statutory, HMRC or payroll filing.',
    diagram: {
      cols: 4, rows: 2,
      nodes: [
        { id: 'ui', label: 'React interface', sub: 'sandboxed', col: 0, row: 0, note: 'Has no direct access to Node or the file system.' },
        { id: 'books', label: 'Ledger engine', sub: 'posting, VAT', col: 0, row: 1, note: 'Pages call it and never write balances themselves.' },
        { id: 'ipc', label: 'Secure IPC', sub: 'one function', col: 1, row: 0, note: 'Whitelisted channels only, with every payload validated by Zod.' },
        { id: 'main', label: 'Main process', sub: 'roles, services', col: 2, row: 0, note: 'Checks the sender and the role, then runs the service.' },
        { id: 'db', label: 'SQLite', sub: 'Prisma', col: 3, row: 0, note: 'Every change writes its audit entry in the same transaction.' },
      ],
      edges: [['ui', 'ipc'], ['ipc', 'main'], ['main', 'db'], ['ui', 'books']],
    },
    shots: [{ src: m('ledgerdesk-dashboard'), caption: 'Dashboard' }, { src: m('ledgerdesk-sales'), caption: 'Sales and invoicing' }, { src: m('ledgerdesk-bank'), caption: 'Bank' }, { src: m('ledgerdesk-vat'), caption: 'VAT' }, { src: m('ledgerdesk-reports'), caption: 'Trial balance' }],
  },
  {
    id: 'wsn', title: 'Mobility-Aware WSN', repo: gh('WirelessTCP'), video: false, cover: m('wsn-speed-comparison'),
    line: 'What happens to a sensor network when the sensors start moving.',
    description: 'A Python simulation of moving wireless sensors that measures delivery, loss and delay, and predicts which links will fail.',
    problem: 'Routes in a sensor network are chosen before the nodes move. The faster they move, the more routes break in transit.',
    solution: 'A step-by-step simulation with a radio model, multi-hop routing and retries, plus a decision tree that flags risky links and shows its rules.',
    features: [
      ['Live topology', 'A Streamlit dashboard draws links by strength or by predicted risk.'],
      ['Speed comparison', 'Runs the same network at speeds from 0 to 20 m/s.'],
      ['Readable model', 'The decision tree shows its rules, accuracy and confusion matrix.'],
    ],
    challenges: [
      ['A model that flattered itself', 'Random Waypoint movement bunches nodes in the centre and makes mobile networks look better. Random Direction avoids that.'],
      ['Choosing a route', 'Dijkstra uses expected transmissions, not distance, so it prefers reliable links.'],
    ],
    mine: 'Solo project: the simulation, radio and routing models, prediction and dashboard.',
    stack: ['Python', 'NumPy', 'NetworkX', 'scikit-learn', 'Streamlit'],
    data: 'Everything is simulated. No hardware was used.',
    diagram: {
      cols: 4, rows: 3,
      nodes: [
        { id: 'mob', label: 'Mobility', sub: 'random direction', col: 0, row: 0, note: 'Nodes travel in straight lines and bounce off the walls.' },
        { id: 'net', label: 'Network', sub: 'radio, routing', col: 0, row: 2, note: 'Signal falls with distance. Routes minimise expected transmissions.' },
        { id: 'sim', label: 'Simulation', sub: '1 step = 1 s', col: 1, row: 1, note: 'Route, move, transmit, measure. Up to four attempts per hop.' },
        { id: 'pred', label: 'Prediction', sub: 'decision tree', col: 2, row: 0, note: 'Learns which links are about to fail.' },
        { id: 'perf', label: 'Metrics', sub: 'delivery, delay', col: 2, row: 2, note: 'Packet delivery, loss, delay and connectivity for each step.' },
        { id: 'dash', label: 'Dashboard', sub: 'Streamlit', col: 3, row: 1, note: 'Shows the network live, with speed and range controls.' },
      ],
      edges: [['mob', 'sim'], ['net', 'sim'], ['sim', 'pred'], ['sim', 'perf'], ['pred', 'dash'], ['perf', 'dash']],
    },
    shots: [{ src: m('wsn-speed-comparison'), caption: 'Results by node speed' }, { src: m('wsn-performance-over-time'), caption: 'One mobile run over time' }],
  },
]

export const more = [
  { title: 'Print N Craft', note: 'A live website for a signage maker in Gurugram, with an estimate calculator that sends quotes to WhatsApp. React and Vite, built with a collaborator.', repo: gh('PRINT-N-CRAFT'), live: 'https://print-n-craft.vercel.app' },
  { title: 'InvoiceDesk', note: 'Invoice tracking for small businesses in India. NestJS, Next.js and PostgreSQL. In early development.', repo: gh('InvoiceDesk') },
]
