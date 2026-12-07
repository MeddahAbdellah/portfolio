// The career schematic, the single source of truth for the portfolio.
// The page renders this markup and board data (src/components/schematic), and
// the chat agent reads the same content (src/lib/schematic-context.js), so the
// two cannot drift apart. Edit the schematic here.

/** Title block, board frame, case files and footer. The board itself is drawn by board.js. */
export const SCHEMATIC_HTML = `<header class="band head" id="top">
  <div class="wrap hg">
    <div>
      <h1>Abdallah</h1>
      <p class="lede">Software engineer at Sanofi and founder of Alethio, after embedded systems, health tech at Padoa and energy analytics at Citron. Based near Paris, working in French and English. Pick what you’re hiring for and follow the wire to the work that proves it.</p>
    </div>
    <div class="tb">
      <dl>
        <div><dt>Drawing</dt><dd>Career schematic</dd></div>
        <div><dt>Prepared for</dt><dd>Hiring teams</dd></div>
        <div><dt>Revision</dt><dd>November 2026</dd></div>
      </dl>
      <div class="lg">
        <p>Figures are marked by how I know them</p>
        <div class="tags"><span class="tag m">measured or actual</span><span class="tag b">blind test</span><span class="tag o">observed</span><span class="tag e">estimate</span><span class="tag a">my assessment</span></div>
      </div>
      <div class="ct"><span>Contact</span><a href="https://github.com/MeddahAbdellah" target="_blank" rel="noreferrer">GitHub</a><a href="https://www.linkedin.com/in/meddahabdallah/" target="_blank" rel="noreferrer">LinkedIn</a><a href="/cv_meddah_abdallah.pdf" target="_blank">Résumé (PDF)</a><a href="tel:+33769238622">07 69 23 86 22</a></div>
      <div class="ln"><span>Language</span><a href="/" hreflang="en" lang="en" aria-current="page">English</a><a href="/fr/" hreflang="fr" lang="fr">Français</a></div>
      <div class="ln"><span>Writing</span><a href="/articles/">Articles</a><a href="/articles/invisible-maze/">The Invisible Maze</a></div>
    </div>
  </div>
</header>

<main>
<section class="band bb" aria-label="Hiring needs wired to the roles that show them">
  <div class="board" id="board">
    <div class="needs" id="needs">
      <h2 id="needs-h">What are you hiring for?</h2>
      <div class="menu" id="menu" role="radiogroup" aria-labelledby="needs-h"></div>
    </div>
    <div class="comps" id="comps">
      <h2>Where it shows up</h2>
      <p class="tracing" id="trace" aria-hidden="true"></p>
    </div>
    <svg class="wires" id="wires" aria-hidden="true"></svg>
    <p class="sr" id="live" aria-live="polite"></p>
  </div>
</section>

<section class="band co" id="sanofi" aria-labelledby="h-sanofi">
  <div class="wrap">
    <header class="coh"><h2 id="h-sanofi">Sanofi</h2><p>Software engineer on GenAI and document intelligence, now. A regulated pharma company where seven teams worked on regulatory-document tools.</p></header>

    <article class="st" id="s-opportunity">
      <h3>Six-month documents were worth fixing, and Claude was the way in</h3>
      <div class="two">
        <div class="txt">
          <p><b>The opportunity.</b> Some regulatory documents took about six months to produce, and finishing them sooner could be worth millions of euros a day.</p>
          <p><b>What stood in the way.</b> An unintuitive editor where users configured AI blocks by hand, and an AI architecture of complex prompting and retrieval built around the limits of older models.</p>
          <p><b>Getting Claude in.</b> I worked with the platform and legal teams to enable Claude inside Sanofi. Its capabilities helped with exactly those limits: context management, retrieval complexity and extensive prompting.</p>
        </div>
        <div class="figrow col">
          <div><span class="fv">6 months</span><span class="fl">roughly how long some regulatory documents took to produce</span></div>
          <div><span class="fv">€ millions a day</span><span class="fl">potential value of finishing them sooner <span class="tag e">estimate</span></span></div>
        </div>
      </div>
    </article>

    <article class="st" id="s-agent">
      <h3>A shared agent that can’t free-write took active users from 22 to 3,000 in a month</h3>
      <div class="two">
        <div class="txt">
          <p><b>The bet.</b> The platform already had typed capabilities and tools. I believed newer models could take on more of the orchestration when given suitable tools, so exposing those capabilities to an agent could replace a lot of feature development.</p>
          <p><b>The objection.</b> Product stakeholders worried that an agent would write compliance documents freely, outside the required process. Explaining the architecture didn’t change the picture in their heads.</p>
          <p><b>Going to the users.</b> I asked product to connect me with users, to test my own hypothesis: either the agent solves a real problem, or I learn what product understood that I had missed. Users struggled to configure the AI blocks used for generation, often misconfigured them, and hit friction that stopped them from finishing. I documented it, found the influential business and product people who worked closest to users, and met each product team individually before committing to a shared design.</p>
          <p><b>The architecture.</b> A configurable agent library that every document team integrates on its own. Every team gets the same reading capabilities, and unrestricted writing is disabled. Each team builds its own document-generation tools, which enforce its compliance requirements. Requests the agent can’t serve are logged, so teams see which tool to build next.</p>
          <p><b>The proof.</b> A POC with a mode for each document type and its generation restrictions, behind a feature flag so stakeholders could try it themselves. They valued the information they could get out through the agent, the end of manual AI-block configuration and the drop in friction. Using it made the architecture click, and they endorsed it.</p>
          <p><b>What changed.</b> Active users went from 22 to 3,000 within a month. The agent was the only new feature and became the most-used path; the older features stayed available, but users rarely went there or stayed long. The project went from seven teams to four, with consolidation toward one in progress, and people were reassigned to other projects. Plenty is left to build, and keeping the people who create value lets the company deliver more.</p>
        </div>
        <div class="figs">
          <figure aria-label="The shared agent can only reach a document through a team’s own tools and the existing generation workflow">
            <figcaption class="fh">How a compliance document gets written</figcaption>
            <div class="cw">
              <ol class="chain">
                <li><span class="node">User</span><span class="edge">asks in chat</span></li>
                <li><span class="node">Shared agent library</span><span class="edge">picks a mode</span></li>
                <li><span class="node">Document-type mode</span><span class="edge">exposes the team’s tools</span></li>
                <li><span class="node">Team’s generation tools</span><span class="edge">call</span></li>
                <li><span class="node k">Existing generation workflow</span><span class="edge">produces</span></li>
                <li><span class="node">Compliance document</span></li>
              </ol>
              <div class="noway" aria-hidden="true"><span>no free writing</span></div>
            </div>
            <p class="cap">Every team shares the agent’s reading; each team’s own tools decide what gets written. Requests no tool can serve are logged as the next tool to build.</p>
          </figure>
          <figure>
            <figcaption class="fh">Active users</figcaption>
            <div class="rows">
              <div class="row"><span class="rl">Before the agent</span><span class="track"><span class="fill" style="width:0.73%"></span></span><span class="rv">22</span></div>
              <div class="row"><span class="rl">One month later</span><span class="track"><span class="fill" style="width:100%"></span></span><span class="rv">3,000</span></div>
            </div>
            <p class="cap"><span class="tag m">measured</span>Google Analytics. The agent was the only new feature in that month.</p>
          </figure>
          <figure>
            <figcaption class="fh">Teams on the project</figcaption>
            <div class="tm">
              <div><div class="blk"><i></i><i></i><i></i><i></i></div><span>4 teams remain, consolidating toward 1</span></div>
              <div><div class="blk out"><i></i><i></i><i></i></div><span>3 teams’ people moved to other projects</span></div>
            </div>
            <p class="cap">Seven teams became four. Nobody was let go.</p>
          </figure>
        </div>
      </div>
    </article>

    <article class="st" id="s-infra">
      <h3>One document platform for seven teams, shipped on the security team’s terms</h3>
      <figure class="dur">
        <figcaption class="fh">Complying cost weeks. Fighting first would have cost months.</figcaption>
        <div class="durg">
          <div class="dr"><span class="dl">AWS, my first choice</span><span class="dt"><i class="seg" style="width:1.7%"></i><i class="seg tail" style="left:1.7%;width:.8%"></i></span><span class="dv"><b>2–3 days</b><span class="tag e">estimate</span></span></div>
          <div class="dr"><span class="dl">OpenShift, as required</span><span class="dt"><i class="seg" style="width:17.5%"></i><i class="seg tail" style="left:17.5%;width:5.8%"></i></span><span class="dv"><b>3–4 weeks</b><span class="tag m">actual</span></span></div>
          <div class="dr"><span class="dl">Escalate, then OpenShift anyway</span><span class="dt"><i class="seg ar" style="width:75%"></i><i class="seg" style="left:75%;width:17.5%"></i><i class="seg tail" style="left:92.5%;width:5.8%"></i></span><span class="dv"><b>about 3 months</b>, then <span class="nw">3–4 weeks</span><span class="tag e">estimate</span></span></div>
          <div class="ax"><span></span><span class="tk"><i style="left:0">0</i><i class="mid" style="left:25%">1 month</i><i style="left:50%">2 months</i><i class="mid" style="left:75%">3 months</i><i style="left:100%">4 months</i></span><span></span></div>
        </div>
        <p class="cap">Solid bars run to the low end of each range, the lighter tail to the high end. Hatched is time spent escalating.</p>
      </figure>
      <div class="two">
        <div class="txt">
          <p><b>The choice.</b> I evaluated Microsoft Word add-ins against ONLYOFFICE and chose ONLYOFFICE for control over the interface, document styling and extensibility. Styling mattered: dedicated teams are responsible for formatting regulatory documents.</p>
          <p><b>The hosting argument.</b> I wanted AWS, where the infrastructure already existed; my estimate was two or three days. The security and platform teams required OpenShift, where they had established and controlled the security standards they wanted held across teams. There, my permissions were restricted, progress depended on other teams’ emails and interventions, and Argo CD wasn’t available for an automated deployment others could reproduce. I made the case to the teams, including the OpenShift architecture lead: more effort now, more maintenance later. They held their position. Escalating could have taken three months by my estimate and likely ended the same way, so I accepted the requirement and invested in continuity instead.</p>
        </div>
        <div class="txt">
          <p><b>What I built.</b> Secure multi-tenant infrastructure on OpenShift; document-level transactions to cope with API instability and concurrent operations; collaborative editing that keeps documents consistent; compatibility with Microsoft Word; and a reusable internal package covering interfaces, routes, storage configuration and document operations. I documented every feature and maintained the package as adoption grew, until all seven teams shared it.</p>
          <p><b>What I left behind.</b> A runbook written during the deployment, so the next team can reproduce it without rediscovering the process:</p>
          <ul class="rb">
            <li>The deployment and redeployment procedure</li>
            <li>Dependencies and access restrictions</li>
            <li>Who to contact at each stage</li>
            <li>The emails and requests that move each step forward</li>
            <li>Waiting times, bottlenecks and operational difficulties</li>
          </ul>
          <p><b>Under the hood.</b> OOMKill diagnosis, Pod Security Admission policies, TLS termination and custom CA certificates.</p>
        </div>
      </div>
    </article>
  </div>
</section>

<section class="band co navy" id="alethio" aria-labelledby="h-alethio">
  <div class="wrap">
    <header class="coh"><h2 id="h-alethio">Alethio</h2><p>Founder and sole engineer, now. An AI diagnostic assistant for construction and heavy-equipment technicians, tested in the field at Kiloutou. <a href="https://alethio.fr">alethio.fr</a></p></header>

    <article class="st" id="s-kiloutou">
      <h3>What I saw at Kiloutou made the agent’s advice doable in the field</h3>
      <div class="two">
        <div class="txt">
          <p><b>The problem.</b> Alethio recommended electrical measurements that were technically valid but hard to do in practice: technicians had to locate individual pins, find wires inside large harnesses and get hold of measurement equipment.</p>
          <p><b>What I saw.</b> During field testing at Kiloutou, technicians often had identical working machines and spare components on hand.</p>
          <p><b>The change.</b> I changed the agent’s system prompt to put practical alternatives first when appropriate: safe component substitution, and comparing behavior against a working machine. A small technical change, built on a much better understanding of the users’ environment.</p>
          <p><b>What I can claim.</b> Both figures were measured after the change. It wasn’t a controlled experiment, so I don’t claim the prompt alone caused them.</p>
        </div>
        <div>
          <div class="figrow">
            <div><span class="fv">−50%</span><span class="fl">messages to reach a fix</span></div>
            <div><span class="fv">+5</span><span class="fl">machines repaired per technician each month</span></div>
          </div>
          <p class="cap"><span class="tag m">measured, not a controlled test</span></p>
          <div class="ba">
            <div><p class="bal">Advice before</p><p>A precise electrical measurement: find the pin, find the wire in the harness, get the meter.</p></div>
            <div><p class="bal">Advice after, when appropriate</p><p>A safe component swap, or a comparison with an identical working machine.</p></div>
          </div>
        </div>
      </div>
    </article>

    <article class="st" id="s-tracing">
      <h3>A tracing tool answered 100 of 100 schematic questions correctly in a blind test</h3>
      <div class="two">
        <div class="txt">
          <p><b>The problem.</b> Heavy-equipment schematics are large and complex, and models struggle to read them directly.</p>
          <p><b>The tool.</b> I built a tracing capability that Alethio’s agent uses to interpret those schematics. To me it’s the key example of extending a model’s capabilities through a specialized tool.</p>
          <p><b>The limits.</b> The result holds for this test set. Checking answers by hand is slow, which capped its size, and I’d like to run a larger one.</p>
          <p><b>In front of customers.</b> When prospects ask whether ChatGPT or Claude could replace Alethio, I pick schematics where the comparison caught the general models making mistakes and show Alethio’s answer on the same one. It makes the value concrete, and one prospect has said they intend to buy.</p>
        </div>
        <figure class="seq">
          <figcaption class="fh">How the blind test ran</figcaption>
          <ol>
            <li><b>50</b> complex schematics, picked at random</li>
            <li><b>100</b> questions about them</li>
            <li>Alethio, ChatGPT and Claude answer every question. Alethio’s agent was written before the test and not tuned on it.</li>
            <li>A review page I built with Claude Code shows each schematic and the answers, hiding which system gave which</li>
            <li>I check each answer against the schematic and pick the correct one</li>
          </ol>
          <p class="res"><span class="big">100 / 100</span><span class="rt">Alethio was correct every time, and its answer was the one I picked. <span class="tag b">blind test</span></span></p>
        </figure>
      </div>
    </article>

    <article class="st" id="s-camera">
      <h3>Camera guidance stays cheap because the expensive model only looks when it has to</h3>
      <figure class="lanes" aria-label="Over one session the VLM scans twice, SAM 3.1 tracks continuously and JEV checks often, flagging the moment a rescan is needed">
        <figcaption class="fh">One guidance session, left to right</figcaption>
        <div class="lgrid" style="--f:58%">
          <span class="ll">VLM<small>understands</small></span>
          <span class="lt"><i class="scan" style="left:0;width:12%"><b>scan</b></i><i class="scan" style="left:60%;width:12%"><b>rescan</b></i></span>
          <span class="ll">SAM 3.1<small>tracks</small></span>
          <span class="lt"><i class="trk" style="left:12%;right:0"></i></span>
          <span class="ll">JEV<small>watches</small></span>
          <span class="lt"><i class="tks" style="left:12%;right:0"></i><i class="flag" style="left:58%"></i></span>
          <span class="ll">Technician<small>follows</small></span>
          <span class="lt"><i class="ps" style="left:58%;width:14%"><b>pause</b></i></span>
        </div>
        <p class="cap">At the dashed line, JEV flags a change, the agent asks the technician to pause, and the VLM takes a fresh look. A sketch of the flow, not measured data.</p>
      </figure>
      <div class="cols3">
        <div><h3>VLM understands</h3><p>Produces the initial visual interpretation, the map or the path, and scans again when needed. It’s the expensive step.</p></div>
        <div><h3>SAM 3.1 tracks</h3><p>Follows the relevant mask through the video between scans.</p></div>
        <div><h3>JEV watches</h3><p>Inspects the video more often and helps decide when the agent should ask the technician to pause for another VLM scan.</p></div>
      </div>
      <p class="res2">The feature helps technicians follow instructions through their phone camera. Because the expensive model only looks when it has to, it runs at very low cost while keeping quality high.<span class="tag a">my assessment</span></p>
    </article>
  </div>
</section>

<section class="band co" id="padoa" aria-labelledby="h-padoa">
  <div class="wrap">
    <header class="coh"><h2 id="h-padoa">Padoa</h2><p>Full-stack engineer for three years, then back as a freelance contractor. Health tech used by doctors, built by about 200 developers in squads with designers but no product managers, so developers owned requirements, features and tickets.</p></header>
    <p class="sub">Back as a freelance contractor</p>
    <article class="st" id="s-sign">
      <h3>Digital signatures for five million users, with 15,000 signed on launch day</h3>
      <div class="two">
        <div class="txt">
          <p><b>The requirement.</b> Occupational-health documents that used to be signed on paper needed traceable digital signatures. The rules varied by document type: who can sign, who can sign on someone else’s behalf, and whether the doctor, the employee or both must sign.</p>
          <p><b>Organizing it.</b> I worked through the requirements with designers, management, developers and business stakeholders, wrote the tickets, split the work across sub-squads, estimated it, and separated what had to ship from what could wait.</p>
          <p><b>Building it.</b> APIs first. Business rules isolated in pure functions and heavily unit-tested, with the critical ones reviewed directly with product. A minimum scope for business validation, iterations on misunderstood requirements, wrong interpretations and bugs, then business sign-off before production.</p>
          <p><b>Afterwards.</b> The second phase shipped with the same method and rolled out successfully.</p>
        </div>
        <div>
          <div class="figrow">
            <div><span class="fv">5 million</span><span class="fl">users in scope</span></div>
            <div><span class="fv">15,000</span><span class="fl">signatures on launch day <span class="tag m">actual</span></span></div>
          </div>
          <p class="fh" style="margin-top:28px">Launch readiness</p>
          <ul class="rb">
            <li>Logging and alerts on every exposed service</li>
            <li>Kibana dashboards for API calls, signatures and customer activity</li>
            <li>Support team trained, with escalation procedures</li>
            <li>Engineers on early-morning coverage for service opening</li>
            <li>The whole team on call on launch day, with new feature work paused</li>
          </ul>
        </div>
      </div>
    </article>
    <div class="mini">
      <article class="ms" id="s-mv3"><h3>A staged Manifest V3 migration across the Chromebook fleet</h3><p>The fleet authenticated into Padoa’s system through a browser extension built on Manifest V2, which was being deprecated, so a failed migration could break device authentication everywhere. I migrated it to V3, split the fleet into deployment groups, validated the first group before expanding, and ran the whole migration myself.</p></article>
    </div>
    <p class="sub">Full-stack engineer, three years</p>
    <div class="mini m3">
      <article class="ms" id="s-waiting"><h3>A virtual waiting room, because a doctor switched teleconsultation off</h3><p>During COVID I worked with doctors and external teams, including Doctolib, on teleconsultation. On a field visit I watched a doctor disable it: incoming calls were too disruptive, so assistants redirected patients to the phone. I introduced a virtual waiting room that tests the patient’s camera, microphone and connection first, then replaces the ringing call with a discreet count of patients waiting. Doctors start when they’re ready, without an assistant in the loop.</p></article>
      <article class="ms" id="s-measure"><h3>Measurements without leaving the office</h3><p>On another visit, doctors were leaving their offices to take measurements on a shared computer connected to medical devices, logging in and out each time. They had built a workaround instead of reporting it. I separated the measurement application from the clinical one: doctors request measurements remotely, assistants take them through a dedicated interface and see only what was requested, and doctors keep the original flow.</p></article>
      <article class="ms" id="s-chromebook"><h3>From iPads to cheaper Chromebooks, without dropping the iPads</h3><p>Padoa wanted cheaper Chromebooks and one PWA instead of a separate native iPad app, but the video provider couldn’t deliver the camera features through the PWA on iPad. I wrote a native Objective-C plugin, a language I hadn’t specialized in, that renders the video natively and syncs its position, size and visibility with the web interface through events, so it looks built in, chat included.</p></article>
    </div>
  </div>
</section>

<section class="band co" id="open-source" aria-labelledby="h-open-source">
  <div class="wrap">
    <header class="coh"><h2 id="h-open-source">Open-source contributions</h2><p>Both made while at Padoa, where the product needed more than its frameworks offered.</p></header>
    <div class="mini m2">
      <article class="ms" id="s-angular"><h3>Async redirects in Angular’s router, because Padoa needed them</h3><p>Padoa’s application needed route redirects that wait on asynchronous work, and Angular’s router couldn’t do it: redirects had to be decided synchronously. Rather than work around the framework, I contributed asynchronous redirects to Angular itself, so every Angular application can use them.</p></article>
      <article class="ms" id="s-ble"><h3>Working with the Chrome team on Bluetooth for medical devices</h3><p>Chromium’s experimental Bluetooth Low Energy APIs weren’t stable enough for Padoa’s connected medical devices, especially around BLE server advertisements. I investigated the browser’s behavior, worked directly with the Chrome team and contributed to Chromium to help resolve it.</p></article>
    </div>
  </div>
</section>

<section class="band co" id="citron" aria-labelledby="h-citron">
  <div class="wrap">
    <header class="coh"><h2 id="h-citron">Citron</h2><p>Tech lead of 23 developers across frontend and backend, for a year and a half. Software that analyzed electricity consumption and recommended energy savings, using sensors deployed across France.</p></header>
    <article class="st" id="s-ingest">
      <h3>One ingestion pipeline for sensors from many providers</h3>
      <div class="two">
        <div class="txt">
          <p>Sensors from different providers produced different data that had to be collected, processed, normalized and stored in one place.</p>
          <p>I built provider-specific connectors, set up RabbitMQ-based ingestion with routing to the right processing connector, used dead-letter queues to catch processing failures, and stored normalized data in ClickHouse for analysis.</p>
          <p>I owned the ingestion and the storage integration, not the administration of ClickHouse itself.</p>
        </div>
        <figure aria-label="Sensor data flows through provider connectors and RabbitMQ to processing connectors and ClickHouse, with failures sent to a dead-letter queue">
          <figcaption class="fh">How sensor data reaches ClickHouse</figcaption>
          <div class="cw cz">
            <ol class="chain">
              <li><span class="node">Sensors, several providers</span><span class="edge">collected by</span></li>
              <li><span class="node">Provider connectors</span><span class="edge">publish to</span></li>
              <li><span class="node">RabbitMQ ingestion</span><span class="edge">routes to</span></li>
              <li><span class="node">Processing connectors</span><span class="edge">normalize into</span></li>
              <li><span class="node k">ClickHouse</span></li>
            </ol>
            <div class="dlq">Dead-letter queue<small>on processing failure</small></div>
          </div>
        </figure>
      </div>
    </article>
    <article class="st" id="s-team">
      <h3>Standards that spread across a team of 23</h3>
      <div class="two">
        <div class="txt">
          <p>The challenge was keeping engineering standards consistent and spreading good practices across a large team. I focused on making sure developers understood how their technologies work underneath, not just their APIs.</p>
        </div>
        <ul class="rb">
          <li>Architecture decision records (ADRs)</li>
          <li>Code ownership, with developers championing specific practices and technical areas</li>
          <li>Linters and automated checks to enforce standards</li>
          <li>Advanced training sessions on TypeScript, Angular and Redux</li>
        </ul>
      </div>
    </article>
  </div>
</section>

<section class="band co" aria-label="ENGIE and embedded systems">
  <div class="wrap pairg">
    <div id="engie">
      <header class="coh"><h2>ENGIE</h2><p>Senior full-stack engineer, three months.</p></header>
      <article class="ms" id="s-engie"><h3>I left a job that needed a junior, and recommended one</h3><p>I was hired as a senior full-stack engineer after a senior-level interview process. Once there, I found the team needed a junior frontend developer. My cost was out of proportion to the value the role required, so I left and recommended a junior frontend developer who fit it better.</p></article>
    </div>
    <div id="embedded">
      <header class="coh"><h2>Embedded systems</h2><p>Embedded software engineer for two years, across several assignments.</p></header>
      <article class="ms" id="s-embedded"><h3>Where I learned how code really runs</h3><p>I designed embedded software around real product requirements, and on one assignment spotted a requirement and came up with a mesh-network architecture for it on my own. Those years gave me everything below the application: logic gates, processor architecture, machine instructions, assembly and memory management, and how runtimes like V8 and native software end up executing on hardware.</p></article>
    </div>
  </div>
</section>
</main>

<footer class="band foot">
  <div class="wrap">
    <p class="last">Across every role the habit is the same: check that the requirement solves the real problem, build the fix, and own its deployment and adoption. I’ve been coding since 2009 and writing production code since 2019. Today I mostly direct Claude Code the way I directed a team at Citron, and keep the architecture and its long-term side effects as my job.</p>
    <div class="fr"><p><b>Abdallah</b>, near Paris. Software engineer at Sanofi, founder of <a href="https://alethio.fr">Alethio</a>.</p><p><a href="#top">Back to the schematic</a></p></div>
  </div>
</footer>
`;

/** Enclosures on the board: [group id, name, note]. */
export const ENCLOSURES = [['now','Now','Sanofi and Alethio, in parallel'],['before','Before','most recent first']];

/** Roles on the board. g: enclosure, t: title, y: tenure, r: role, s: summary, a: anchor of the case file. */
export const ROLES = [
{id:'sanofi',g:'now',t:'Sanofi',y:'now',r:'Software engineer, GenAI and document intelligence',s:'Brought Claude in, built the shared document platform and agent. 22 to 3,000 active users in a month.',a:'sanofi'},
{id:'alethio',g:'now',t:'Alethio',y:'now',r:'Founder and sole engineer',s:'AI diagnostics for construction-equipment technicians, shaped by field tests at Kiloutou.',a:'alethio'},
{id:'padoa',g:'before',t:'Padoa',y:'3 years + freelance',r:'Full-stack engineer, later freelance contractor',s:'Field visits with doctors, contributions to Chromium and Angular, signatures for five million users.',a:'padoa'},
{id:'engie',g:'before',t:'ENGIE',y:'3 months',r:'Senior full-stack engineer',s:'Left after three months and recommended a junior who fit the role better.',a:'engie'},
{id:'citron',g:'before',t:'Citron',y:'1.5 years',r:'Tech lead, 23 developers',s:'Led a team building energy analytics from sensors across France.',a:'citron'},
{id:'embedded',g:'before',t:'Embedded systems',y:'2 years',r:'Embedded software engineer',s:'Mesh networking, assembly and memory: how code really runs on hardware.',a:'embedded'}];

/** Need groups, in menu order. */
export const NEED_GROUPS = ['Roles','Customers and the field','Organizations','Engineering'];

/**
 * Hiring needs. g: index into NEED_GROUPS, n: label, p: proofs keyed by role id.
 * Each proof is [title, html, evidence class, evidence label, anchor of the case it comes from].
 */
export const NEEDS = [
{id:'end-to-end',g:0,n:'Forward deployed, end to end',p:{
 sanofi:[['Discover, prototype, get adopted','Watched users and met each product team before committing to a design, shipped a POC behind a feature flag, and saw active users go from <mark>22 to 3,000</mark> in a month.','m','measured','s-agent']],
 alethio:[['Field test, small change','Testing at Kiloutou showed technicians had working machines and spare parts at hand, so I changed the agent to use them. Afterwards, conversations needed <mark>half the messages</mark> to reach a fix.','m','measured, not a controlled test','s-kiloutou']],
 padoa:[['Spot the workaround nobody reported','On a field visit I watched a doctor switch teleconsultation off because calls were too disruptive. I designed a virtual waiting room so doctors take patients when they’re ready.','','','s-waiting']]}},
{id:'ai-engineer',g:0,n:'Applied AI engineer',p:{
 sanofi:[['An agent that reached production','A shared agent library whose writing goes only through each team’s generation tools took active users from <mark>22 to 3,000</mark> in a month.','m','measured','s-agent'],['Claude in a regulated company','Worked with the platform and legal teams to enable Claude inside Sanofi, to replace prompting and retrieval workarounds built for older models.','','','s-opportunity']],
 alethio:[['A tool that extends the model','Large heavy-equipment schematics are hard for models to read, so I built the agent a tracing tool: <mark>100 of 100</mark> correct in a blind test that also ran ChatGPT and Claude.','b','blind test','s-tracing'],['Models composed for cost','Camera guidance calls the expensive VLM only when the scene needs a fresh look, with SAM 3.1 tracking and JEV watching in between.','a','my assessment','s-camera']]}},
{id:'solutions',g:0,n:'Solutions architect',p:{
 sanofi:[['Designing within the client’s rules','Security required OpenShift, not AWS. I argued the cost, then shipped on their platform in <mark>3–4 weeks</mark> and left a runbook for the next team.','m','actual','s-infra'],['An architecture stakeholders trust','Product feared an agent writing compliance documents freely. Reading is shared, writing goes through each team’s tools, and a POC behind a feature flag won their endorsement.','','','s-agent']],
 alethio:[['In front of prospects','When prospects ask whether ChatGPT or Claude could replace Alethio, I show where the general models made mistakes on the same schematics. One prospect has said they intend to buy.','','','s-tracing']],
 padoa:[['Working across companies','Worked directly with the Chrome team on Bluetooth for medical devices, and contributed to Chromium.','','','s-ble']],
 citron:[['Many providers, one pipeline','Sensors from several providers each produced different data. I built one pipeline to bring it all together: a connector per provider, RabbitMQ routing to the right processing connector, dead-letter queues for failures, and normalized data in ClickHouse.','','','s-ingest']]}},
{id:'founding',g:0,n:'Founding engineer',p:{
 alethio:[['Founder and sole engineer','Field tests at Kiloutou, a prompt change built on what I saw, and conversations that then needed <mark>half the messages</mark> to reach a fix.','m','measured, not a controlled test','s-kiloutou'],['Building it and selling it','Built the tracing tool, the camera guidance and the demos for prospects myself. One prospect has said they intend to buy.','','','s-tracing']],
 padoa:[['Owning the requirement','Squads had no product managers, so developers owned requirements, features and tickets. I watched doctors work and fixed what they had stopped reporting.','','','s-measure']],
 embedded:[['Spotting the requirement','On one assignment I spotted a product requirement and designed a mesh-network architecture for it on my own.','','','s-embedded']]}},
{id:'full-stack',g:0,n:'Full-stack engineer',p:{
 sanofi:[['A document platform, front to back','Chose ONLYOFFICE over Word add-ins, then built collaborative editing, Word compatibility and document-level transactions into a package all seven teams use.','','','s-infra']],
 padoa:[['Three years of product work','A virtual waiting room and remote measurements born from field visits, and a native video plugin that kept iPads working beside a PWA.','','','s-waiting'],['Signatures for five million users','APIs first, business rules in pure tested functions, and a launch with <mark>15,000 signatures</mark> on day one.','m','actual','s-sign']],
 citron:[['Frontend and backend','Tech lead across both, and builder of the sensor ingestion pipeline: provider connectors, RabbitMQ routing, ClickHouse storage.','','','s-ingest']]}},
{id:'field',g:1,n:'Field discovery',p:{
 sanofi:[['Go and watch the users','Users struggled to configure the AI blocks, often got them wrong and stalled before generating anything. Seeing that made the case for the agent.','o','observed','s-agent']],
 alethio:[['What technicians actually have at hand','At Kiloutou, technicians often had identical working machines and spare parts, so when appropriate the agent now suggests safe swaps and comparisons before hard-to-reach measurements.','','','s-kiloutou']],
 padoa:[['Watch the doctor, not the ticket','A doctor had disabled teleconsultation because incoming calls were too disruptive. The virtual waiting room checks the patient’s setup first and shows a discreet count of who’s waiting.','','','s-waiting'],['The workaround nobody reported','Doctors walked to a shared computer to take measurements, logging in and out each time. Now they request a measurement and an assistant takes it.','','','s-measure']]}},
{id:'adoption',g:1,n:'Driving adoption',p:{
 sanofi:[['22 to 3,000 active users in a month','The agent removed manual AI-block configuration, became the most-used path, and the old paths went quiet.','m','measured','s-agent']],
 alethio:[['Shorter conversations, more repairs','After the field-driven change, conversations took <mark>50% fewer messages</mark> to reach a fix, and each technician repaired five more machines a month.','m','measured, not a controlled test','s-kiloutou']],
 padoa:[['15,000 signatures on launch day','Digital signatures for a five-million-user base, launched with dashboards, alerts, trained support and the whole team on call.','m','actual','s-sign']]}},
{id:'value',g:1,n:'Business value and cost',p:{
 sanofi:[['Months of work, millions a day','Some regulatory documents took about six months. Finishing them sooner could be worth millions of euros a day, which made the editor and the AI architecture worth fixing.','e','estimate','s-opportunity']],
 alethio:[['The expensive model only when needed','In camera guidance, tracking and lighter monitoring carry the video, so the VLM only runs when the scene needs a fresh look.','a','my assessment','s-camera']],
 padoa:[['Cheaper hardware, same features','To move from iPads to cheaper Chromebooks on one PWA, I wrote a native Objective-C plugin that kept video calls working on the existing iPads.','','','s-chromebook']],
 engie:[['Worth less than I cost','Hired as a senior engineer, I found the team needed a junior frontend developer. I left after three months and recommended one who fit.','','','s-engie']]}},
{id:'politics',g:2,n:'Enterprise politics',p:{
 sanofi:[['Pick the battle','I wanted AWS; the security and platform teams required OpenShift. I argued the cost, then shipped on their platform in <mark>3–4 weeks</mark> instead of an estimated three months of escalation.','m','actual','s-infra'],['Let a working demo win the argument','Product pictured an agent free-writing compliance documents, and explaining didn’t help. I met each team and let stakeholders try a POC behind a feature flag. They endorsed it.','','','s-agent']],
 padoa:[['Align business, design and squads','For digital signatures I worked through the requirements with management, designers and business stakeholders, and had the critical rules reviewed by product before launch.','','','s-sign']]}},
{id:'compliance',g:2,n:'Compliance and regulation',p:{
 sanofi:[['Reading is shared, writing is not','Every team gets the agent’s reading capabilities; unrestricted writing is disabled. Each team builds its own generation tools that enforce its compliance requirements.','','','s-agent'],['Bringing Claude in with legal','Worked with the platform and legal teams to enable Claude inside Sanofi.','','','s-opportunity']],
 padoa:[['Signature rules you can trace','Who signs, who can sign for someone else, and whether the doctor, the employee or both must sign varied by document type. I isolated those rules in pure, heavily tested functions and reviewed them with product.','','','s-sign'],['Assistants see only what was asked','Assistants take the measurements doctors request, without access to the rest of the medical examination.','','','s-measure']]}},
{id:'staff',g:2,n:'Staff-level engineering',p:{
 sanofi:[['One platform for seven teams','Chose ONLYOFFICE over Word add-ins, deployed it multi-tenant on OpenShift with document-level transactions, and packaged it so all seven teams built on it.','','','s-infra'],['A shared agent library','One configurable agent library each document team integrates on its own, with unsupported requests logged so teams know which tool to build next. The project went from <mark>seven teams to four</mark>.','','','s-agent']],
 citron:[['Standards that spread','Introduced architecture decision records, code ownership with developers championing practices, and automated checks across a team of 23.','','','s-team']]}},
{id:'leadership',g:2,n:'Technical leadership',p:{
 padoa:[['Scope it, split it, ship it','For digital signatures I wrote the tickets, divided the work across sub-squads, estimated it, and separated what had to ship from what could wait.','','','s-sign']],
 citron:[['Leading 23 developers','Tech lead across frontend and backend. I introduced ADRs, code ownership with developers championing specific practices and areas, and linters and automated checks to enforce standards.','','','s-team'],['Teach the mechanism, not the API','Ran advanced training on TypeScript, Angular and Redux, focused on how the tools work underneath rather than how to call them.','','','s-team']]}},
{id:'beyond-the-model',g:3,n:'Solving what Claude can’t do alone',p:{
 sanofi:[['Retire the old workarounds','The old setup leaned on complex prompting and retrieval built around older models’ limits. With Claude and typed tools, the agent takes on more of the orchestration itself.','','','s-opportunity']],
 alethio:[['Give the model a tool','Large, complex schematics are hard for models to read directly. I built a tracing tool for the agent: <mark>100 of 100</mark> correct in a blind test.','b','blind test','s-tracing'],['Compose models, one job each','A VLM understands the scene, SAM 3.1 tracks the relevant mask, and JEV watches the video and flags when the technician should pause for a fresh scan.','','','s-camera']]}},
{id:'evals',g:3,n:'Evals and evidence',p:{
 sanofi:[['Attribution, not coincidence','Why I credit the agent for 3,000 active users: it was the only new feature, it became the most-used path, and the old paths went quiet in Google Analytics.','o','observed','s-agent']],
 alethio:[['A blind test','50 schematics picked at random, 100 questions, three systems. A review page I built with Claude Code hid which system answered; I checked each against the schematic. Alethio got <mark>all 100</mark> right.','b','blind test','s-tracing'],['Say what the data doesn’t prove','After the Kiloutou change, messages to a fix halved and repairs went up. I report both, and that it wasn’t a controlled experiment.','m','measured, not a controlled test','s-kiloutou']]}},
{id:'reliability',g:3,n:'Shipping reliably at scale',p:{
 sanofi:[['Transactions on an unstable API','Document-level transactions to cope with API instability and concurrent operations, keeping collaborative edits consistent.','','','s-infra']],
 padoa:[['Launch day for five million users','Logging and alerts, Kibana dashboards, trained support with escalation paths, early-morning coverage, and feature work paused for launch: <mark>15,000 signatures</mark> that day.','m','actual','s-sign'],['A fleet migration in stages','Chromebooks authenticated through a Manifest V2 extension facing deprecation. I moved it to V3 and rolled out group by group, validating each before expanding.','','','s-mv3']],
 citron:[['Ingestion that expects failure','Provider-specific connectors, RabbitMQ routing, dead-letter queues for failed processing, and normalized data in ClickHouse.','','','s-ingest']]}},
{id:'low-level',g:3,n:'Low-level engineering',p:{
 padoa:[['Into Chromium itself','Chromium’s experimental Bluetooth Low Energy APIs weren’t stable enough for Padoa’s medical devices. I investigated, worked with the Chrome team and contributed to Chromium.','','','s-ble'],['Native video beside a web app','An Objective-C plugin, a first for me, that renders video natively, separate from the PWA, and syncs its position, size and visibility through events.','','','s-chromebook']],
 embedded:[['From logic gates up','Two years of embedded software: processor architecture, machine instructions, assembly, memory management, and how runtimes like V8 run on hardware.','','','s-embedded'],['A mesh network of my own design','Spotted a product requirement and designed a mesh-network architecture to meet it, on my own initiative.','','','s-embedded']]}},
{id:'oss',g:3,n:'Open-source contributions',p:{
 padoa:[['Async redirects in Angular','Padoa needed route redirects that wait on asynchronous work, and Angular’s router had none, so I contributed them to Angular.','','','s-angular'],['Bluetooth in Chromium','Chromium’s experimental Bluetooth Low Energy APIs weren’t stable enough for Padoa’s medical devices. I worked with the Chrome team and contributed to Chromium.','','','s-ble']]}}];

/** Words the board script writes itself. */
export const BOARD_TEXT = {colon:': ',one:'role highlighted',other:'roles highlighted'};
