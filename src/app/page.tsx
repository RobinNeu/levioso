import Link from "next/link";

const heroClaims = [
  "Die richtige Agentur für Ihr Digitalisierungsvorhaben.",
  "Wir finden die Agentur, die wirklich zu Ihrem Vorhaben passt.",
  "Passende Agentur. Klare Entscheidung. Kein Theater.",
];

const valueBullets = [
  {
    title: "Ein Briefing, statt fünf Wiederholungen",
    description:
      "Wir strukturieren Ihr Vorhaben einmal sauber und teilen es mit allen relevanten Agenturen.",
  },
  {
    title: "Passung statt Zufall",
    description:
      "Kuratierte Matches, ein klarer Concierge-Prozess und Post-Call-Feedback-Scores sichern die Qualität.",
  },
  {
    title: "Klarheit bei Angeboten",
    description:
      "Wir machen Annahmen, Risiken und Roadmap transparent, damit Sie sicher entscheiden können.",
  },
];

const roadmap = [
  {
    phase: "Phase 0 · 1–2 Wochen",
    title: "Landing & Intake live",
    bullets: [
      "WordPress-Landingpage mit dem Intake-Formular (Fluent/Gravity Forms).",
      "Make-Szenarien für Slack-Benachrichtigungen und Datendrehscheibe (Airtable/Supabase).",
      "Post-Call-Feedback und Angebots-Decoder als sofort einsatzfähige Assets.",
    ],
  },
  {
    phase: "Phase 1 · 2–4 Wochen",
    title: "Kuratierte Matches & Automationen",
    bullets: [
      "Saubere Custom Post Types, FitScore-Berechnung und einfache Agentur-Listing-Seite.",
      "Calendly/Cal.com-Einbindung, Follow-up-Automails und erste Leistungsmetriken.",
      "Lead-Magnets und Content-Cluster für kontinuierliche Nachfrage.",
    ],
  },
  {
    phase: "Phase 2 · 4–8 Wochen",
    title: "Partner-Self-Service & Monetarisierung",
    bullets: [
      "Login-Bereich für Agenturen (Members) mit Profilpflege.",
      "Stripe-gestützte Listing- oder Erfolgsfee, plus Live-Kodex und Qualitätsmetriken.",
      "Vorbereitung für spätere Migration auf WeWeb oder Next.js ohne Datenbruch.",
    ],
  },
];

const platforms = [
  {
    title: "WordPress MVP",
    description:
      "Schnell, kosteneffizient und erweiterbar. Ideal, wenn bereits WP-Kompetenz vorhanden ist.",
    highlights: [
      "Custom Post Types für Requests, Agenturen, Matches und Angebote.",
      "Intake- und Feedback-Formulare via Fluent oder Gravity Forms mit Make/Zapier-Automationen.",
      "Supabase oder Airtable als Drehscheibe – WordPress bleibt das Marketing-Frontend.",
    ],
  },
  {
    title: "Low-Code Alternative",
    description:
      "WeWeb + Supabase + n8n: Plattformigeres Setup mit echtem User-Login und Self-Service.",
    highlights: [
      "Saubere Authentifizierung und Rechteverwaltung ohne großes Engineering-Team.",
      "Einfache Erstellung von Listen, Filtern und Portalen bei europäischer Infrastruktur.",
      "Automationen über n8n – selbst gehostet und damit komplett DSGVO-konform.",
    ],
  },
  {
    title: "Voll-Custom Perspektive",
    description:
      "Next.js + Supabase + Prisma + tRPC: maximale Flexibilität für Phase 2/3.",
    highlights: [
      "Individuelle Scoring-Engine, Dashboards und Echtzeitmetriken nach Bedarf.",
      "Supabase als gemeinsame Wahrheit sorgt für nahtlose Migration vom MVP.",
      "Volle Kontrolle über User Experience und Produkt-Roadmap.",
    ],
  },
];

const adminWorkflow = [
  "Intake kommt rein → Slack-Ping und Datenanlage.",
  "Ops kuratiert 2–3 Agenturen und verschickt Profil + Cal-Link.",
  "Feedback-Link nach jedem Call, Score fließt in das Qualitätsrating.",
  "Angebote werden strukturiert, verglichen und mit einer Empfehlung zurückgespielt.",
];

export default function Home() {
  return (
    <div className="min-h-screen bg-levioso-dark text-text-glow">
      <div className="absolute inset-0 bg-starfield opacity-80" aria-hidden />
      <div className="relative">
        <header className="border-b border-white/10 bg-levioso-dark/80 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
            <div className="flex flex-col text-sm uppercase tracking-[0.2em] text-levioso-glow">
              <span className="text-xs text-white/60">Kuratierte Matching-Plattform</span>
              <span className="text-base font-semibold text-text-glow">
                Wir digitalisieren Deutschland
              </span>
            </div>
            <nav className="hidden gap-6 text-sm font-medium text-white/70 md:flex">
              <Link href="#problem" className="transition hover:text-white">
                Problem
              </Link>
              <Link href="#angebot" className="transition hover:text-white">
                Angebot
              </Link>
              <Link href="#roadmap" className="transition hover:text-white">
                Roadmap
              </Link>
              <Link href="#plattformen" className="transition hover:text-white">
                Tech-Optionen
              </Link>
            </nav>
            <Link
              href="#intake"
              className="rounded-full bg-levioso-purple px-5 py-2 text-sm font-semibold text-white shadow-glow transition hover:shadow-neon"
            >
              Kostenfrei starten
            </Link>
          </div>
        </header>

        <main className="mx-auto flex max-w-6xl flex-col gap-20 px-6 py-16 md:py-24">
          <section className="grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]" id="intake">
            <div className="space-y-6">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-levioso-glow">
                Die richtige Agentur für Ihr Digitalisierungsvorhaben
              </p>
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Ein Briefing. 2–3 passende Gespräche. Transparenter Angebotsvergleich.
              </h1>
              <p className="max-w-xl text-lg text-white/80">
                Wir strukturieren Ihr Vorhaben einmal sauber, koordinieren die Erstgespräche und legen die Angebote
                nebeneinander. Deutschland-only, kuratiert, ohne Pay-to-Top.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link
                  href="#contact"
                  className="inline-flex items-center justify-center rounded-full bg-levioso-purple px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:shadow-neon"
                >
                  Kostenfrei starten
                </Link>
                <Link
                  href="#sparring"
                  className="inline-flex items-center justify-center rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white transition hover:border-white"
                >
                  15-Min-Sparring buchen
                </Link>
              </div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur">
              <span className="text-xs uppercase tracking-[0.2em] text-levioso-glow">
                Unsere Kurzclaims
              </span>
              <ul className="mt-6 space-y-4">
                {heroClaims.map((claim) => (
                  <li key={claim} className="rounded-2xl border border-white/10 bg-levioso-blue/60 p-4 text-sm text-white/80">
                    {claim}
                  </li>
                ))}
              </ul>
              <div className="mt-8 rounded-2xl border border-levioso-purple/40 bg-levioso-purple/20 p-5 text-sm text-white/90">
                <p className="font-semibold uppercase tracking-[0.15em] text-levioso-glow">
                  One-Liner
                </p>
                <p className="mt-3 text-base">
                  <strong>Wir digitalisieren Deutschland</strong> ist die kuratierte Matching-Plattform mit Concierge-Begleitung.
                  Wir strukturieren Ihr Briefing einmal sauber, organisieren 2–3 wirklich passende Erstgespräche und
                  vergleichen Angebote transparent – damit Sie schneller und sicherer entscheiden.
                </p>
              </div>
            </div>
          </section>

          <section id="problem" className="rounded-3xl border border-white/10 bg-white/5 p-10 backdrop-blur">
            <span className="text-xs uppercase tracking-[0.2em] text-levioso-glow">Problem</span>
            <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
              Unternehmen verbringen Wochen mit fünf Erstgesprächen und landen trotzdem bei der falschen Agentur.
            </h2>
            <p className="mt-4 text-base text-white/80">
              Statt Orientierung gibt es PowerPoint-Karaoke, wiederholte Briefings und am Ende unsichere Entscheidungen. Wir
              nehmen Ihnen das Agentur-Casting ab: mit strukturierten Briefings, kuratierten Matches und messbarer Qualität.
            </p>
          </section>

          <section id="angebot" className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-levioso-glow">Ihr Vorteil</span>
              <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">Was Sie mit uns gewinnen</h2>
              <p className="mt-4 text-base text-white/80">
                Concierge-Matching bedeutet: Wir kuratieren, begleiten und liefern Entscheidungsgrundlagen. Keine Pay-to-Top
                Listings, keine Zufälle – nur Agenturen, die wirklich passen.
              </p>
              <ul className="mt-6 space-y-5">
                {valueBullets.map((item) => (
                  <li key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <p className="text-lg font-semibold text-white">{item.title}</p>
                    <p className="mt-2 text-sm text-white/80">{item.description}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-white/10 bg-levioso-blue/60 p-8 text-sm text-white/85">
              <h3 className="text-lg font-semibold text-white">Admin-Workflow – Tag 1 einsatzbereit</h3>
              <ul className="mt-5 space-y-3">
                {adminWorkflow.map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="mt-0.5 h-6 w-6 flex-shrink-0 rounded-full border border-levioso-glow text-center text-xs font-semibold leading-6 text-levioso-glow">
                      {index + 1}
                    </span>
                    <span className="text-white/80">{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section id="roadmap" className="space-y-8">
            <div className="flex flex-col gap-3">
              <span className="text-xs uppercase tracking-[0.2em] text-levioso-glow">Roadmap</span>
              <h2 className="text-3xl font-semibold text-white sm:text-4xl">
                Pragmatismus zuerst, Plattform-Perspektive eingebaut
              </h2>
              <p className="text-base text-white/80">
                Wir starten mit einem schnellen MVP und bauen die Plattform in sinnvollen Phasen aus. Jede Phase liefert
                konkrete Mehrwerte und schafft die Basis für den nächsten Schritt.
              </p>
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              {roadmap.map((item) => (
                <article
                  key={item.phase}
                  className="flex h-full flex-col justify-between rounded-3xl border border-white/10 bg-white/5 p-6"
                >
                  <div className="space-y-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-levioso-glow">
                      {item.phase}
                    </p>
                    <h3 className="text-xl font-semibold text-white">{item.title}</h3>
                    <ul className="space-y-3 text-sm text-white/80">
                      {item.bullets.map((bullet) => (
                        <li key={bullet} className="flex gap-3">
                          <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-levioso-glow" aria-hidden />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section id="plattformen" className="space-y-10">
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-levioso-glow">Technische Umsetzung</span>
              <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
                Drei Wege, ein Ziel: die passende Plattform für Ihr Matching
              </h2>
              <p className="mt-4 text-base text-white/80">
                Wir starten pragmatisch mit WordPress, halten aber die Tür für Low-Code oder eine voll individuelle Lösung offen.
                Supabase kann als zentrales System of Record von Anfang an mitlaufen.
              </p>
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              {platforms.map((platform) => (
                <article key={platform.title} className="rounded-3xl border border-white/10 bg-white/5 p-6">
                  <h3 className="text-xl font-semibold text-white">{platform.title}</h3>
                  <p className="mt-3 text-sm text-white/80">{platform.description}</p>
                  <ul className="mt-4 space-y-3 text-sm text-white/75">
                    {platform.highlights.map((highlight) => (
                      <li key={highlight} className="flex gap-3">
                        <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-levioso-glow" aria-hidden />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section
            id="sparring"
            className="rounded-3xl border border-levioso-purple/40 bg-levioso-purple/20 p-10 text-white shadow-glow"
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-3">
                <span className="text-xs uppercase tracking-[0.2em] text-levioso-glow">Concierge-Service</span>
                <h2 className="text-3xl font-semibold text-white sm:text-4xl">
                  Bereit, Ihr Digitalisierungsvorhaben zu beschleunigen?
                </h2>
                <p className="text-base text-white/85">
                  Lassen Sie uns in 15 Minuten klären, welches Setup für Sie am meisten Wirkung entfaltet und welche Agenturen wir
                  zuerst sprechen lassen.
                </p>
              </div>
              <Link
                href="#contact"
                className="inline-flex items-center justify-center rounded-full border border-white/80 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Sparring-Termin sichern
              </Link>
            </div>
          </section>

          <section id="contact" className="space-y-6 pb-16">
            <h2 className="text-3xl font-semibold text-white sm:text-4xl">Intake vorbereiten</h2>
            <p className="max-w-2xl text-base text-white/80">
              Wir liefern Ihnen gern das konkrete Intake-Feldset, die Feedback-Scorecard und alle Landing-Sektionen als Copy.
              Schreiben Sie uns kurz Ihr Vorhaben – wir melden uns innerhalb eines Werktags.
            </p>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
                <h3 className="text-lg font-semibold text-white">Intake-Feldset (Auszug)</h3>
                <ul className="mt-4 space-y-3 text-sm text-white/80">
                  <li>Unternehmen, Ansprechpartner, Kontakt</li>
                  <li>Use-Case, Ziele, Budgetkorridor, Deadline</li>
                  <li>IT-Kontext (ERP/PIM, Cloud/On-Prem) & Arbeitsweise</li>
                  <li>Präferenzen: Time-to-Value vs. Preis, Team-Aufstellung</li>
                </ul>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
                <h3 className="text-lg font-semibold text-white">Feedback-Scorecard</h3>
                <ul className="mt-4 space-y-3 text-sm text-white/80">
                  <li>Diagnose-Tiefe, Use-Case-Verständnis, Risiko-Transparenz</li>
                  <li>Kommentar, Weiterempfehlung ja/nein</li>
                  <li>QualityIndex je Agentur auf Basis der Scores und Win-Rate</li>
                </ul>
              </div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-levioso-blue/60 p-6 text-sm text-white/85">
              <p>
                Bonus: Wir stellen Ihnen auf Wunsch den Angebots-Decoder (Annahmen, Risiken, Preisblöcke, Timeline) als ACF-Template
                zur Verfügung – inklusive Vergleichslogik.
              </p>
            </div>
          </section>
        </main>

        <footer className="border-t border-white/10 bg-levioso-dark/80 py-8 text-center text-xs text-white/60">
          © {new Date().getFullYear()} Wir digitalisieren Deutschland · DSGVO-konforme Concierge-Plattform für Digitalisierungsvorhaben.
        </footer>
      </div>
    </div>
  );
}
