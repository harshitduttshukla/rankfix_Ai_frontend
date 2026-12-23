import Link from "next/link";

/** Targets: "technical seo auditing report" (how to write / structure one, for agencies and consultants). */
export default function Body() {
  return (
    <>
      <p className="lp-prose-lead">
        Running a technical SEO audit is the easy part, because tools find the problems. The hard part is the report. It has to get a busy client to approve the work and give a developer enough to fix it without coming back with questions. Here is a process for writing a technical SEO auditing report that gets acted on, with a template at the end.
      </p>

      <h2 id="two-readers">Write for two readers</h2>
      <p>Every audit report has two audiences, and they want opposite things:</p>
      <ul>
        <li><strong>The decision-maker</strong> (owner, marketing lead) wants to know three things: what&rsquo;s wrong, what it costs, and what you recommend. They read one page.</li>
        <li><strong>The implementer</strong> (developer, CMS editor) wants exact URLs, the current value, the expected value, and how to check the fix. They read everything, once, while fixing.</li>
      </ul>
      <p>
        Structure the report in two layers: a one-page summary up front, and detailed findings behind it. Most reports that get ignored are written for neither reader: too long for the first, too vague for the second.
      </p>

      <h2 id="step-1">Step 1: Agree the scope and collect the data</h2>
      <p>Write down what the audit covers before you start, so the report can&rsquo;t be read as covering more than it does.</p>
      <ul>
        <li>Which hosts and sections (for example <code>www</code> only, or including the blog subdomain), and how many pages were crawled.</li>
        <li>The crawl date and user agent. Results change as the site changes.</li>
        <li>Data sources: your crawl, Google Search Console (indexing and performance), Core Web Vitals field data, and server logs if you have them.</li>
      </ul>

      <h2 id="step-2">Step 2: Group findings by root cause</h2>
      <p>
        Crawlers report symptoms. One misconfigured template can produce 400 &ldquo;missing canonical&rdquo; warnings, 400 &ldquo;duplicate title&rdquo; warnings and 400 &ldquo;thin content&rdquo; warnings. That&rsquo;s one finding, not 1,200. Before you write anything, group warnings by the template or setting that causes them. This step does more than any other to make a report readable.
      </p>

      <h2 id="step-3">Step 3: Score each finding on impact and effort</h2>
      <p>Use a simple, consistent scale and say what it means in the report:</p>
      <div className="lp-prose-table">
        <table>
          <thead>
            <tr>
              <th scope="col">Impact</th>
              <th scope="col">Meaning</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>High</td>
              <td>Stops pages that get (or should get) search traffic from being crawled, indexed or shown</td>
            </tr>
            <tr>
              <td>Medium</td>
              <td>Weakens how existing pages rank or get clicked: speed, duplicate titles, internal linking</td>
            </tr>
            <tr>
              <td>Low</td>
              <td>Best practice or hygiene with small or indirect effect on search</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Do the same for effort: low (a setting or one template line), medium (a template change and testing), high (development work across systems). Order the findings high impact and low effort first. Use Search Console to break ties: the same issue matters more on pages with impressions.
      </p>

      <h2 id="step-4">Step 4: Write every finding the same way</h2>
      <p>Use one fixed block per finding, so developers know where to look:</p>
      <div className="lp-prose-box">
        <p><strong>Finding:</strong> 214 product pages carry <code>&lt;meta name=&quot;robots&quot; content=&quot;noindex&quot;&gt;</code>.</p>
        <p><strong>Why it matters:</strong> Google won&rsquo;t index these pages, so they can&rsquo;t appear in search. 61 of them had impressions in Search Console last quarter.</p>
        <p><strong>Where:</strong> all URLs under <code>/products/</code>; full list in the attached CSV.</p>
        <p><strong>Fix:</strong> remove the noindex from the product template (it was added for the staging site).</p>
        <p><strong>How to verify:</strong> fetch any product URL and confirm there&rsquo;s no noindex in the HTML or the <code>X-Robots-Tag</code> header; then request indexing for the top 20 in Search Console.</p>
        <p><strong>Impact / effort:</strong> High / Low.</p>
      </div>
      <p>
        Leave out the jargon or explain it once. &ldquo;Canonical tag points to a URL that redirects&rdquo; is clear to a developer. Add one sentence on what it means for search, and it&rsquo;s clear to everyone else.
      </p>

      <h2 id="step-5">Step 5: Write the executive summary last</h2>
      <p>Once the findings are written, the summary is easy. Keep it to one page:</p>
      <ol>
        <li>A health score, and the score from the last audit if there was one.</li>
        <li>The top three to five findings, one sentence each, in priority order.</li>
        <li>What fixing them should change, in plain terms (for example: &ldquo;214 product pages can be indexed again&rdquo;).</li>
        <li>What you need from them: approval, developer time, access.</li>
      </ol>
      <p>Don&rsquo;t promise rankings or traffic numbers. Promise the fixes and how you&rsquo;ll measure them.</p>

      <h2 id="step-6">Step 6: Hand off fixes as tickets, not a PDF</h2>
      <p>
        A PDF gets read once. Turn each high and medium finding into a ticket in whatever the developers use (Jira, Linear, GitHub issues). Paste the finding block from step 4 as the description and the verification step as the acceptance criteria. Attach CSVs of affected URLs, not screenshots of them.
      </p>

      <h2 id="step-7">Step 7: Verify and report the result</h2>
      <p>
        When a fix ships, re-crawl the affected URLs to confirm it&rsquo;s live. Then compare Search Console clicks and impressions for those pages over the 28 days before and the 28 days after. A short follow-up note, &ldquo;these fixes went live, this changed&rdquo;, gets the next audit approved.
      </p>

      <h2 id="template">Technical SEO audit report template</h2>
      <p>Copy this outline and fill it in:</p>
      <ol>
        <li><strong>Summary</strong>: score, top findings, expected outcome, what you need.</li>
        <li><strong>Scope and method</strong>: hosts, pages crawled, dates, data sources.</li>
        <li><strong>Crawling and indexation</strong>: robots.txt, sitemaps, noindex, canonicals, status codes.</li>
        <li><strong>Site structure</strong>: internal links, orphan pages, click depth, redirects.</li>
        <li><strong>Performance</strong>: Core Web Vitals by template, page weight.</li>
        <li><strong>Mobile and rendering</strong>: viewport, content parity, JavaScript-dependent content.</li>
        <li><strong>On-page technical</strong>: titles, descriptions, headings, duplicates.</li>
        <li><strong>Structured data and international</strong>: schema validity, hreflang.</li>
        <li><strong>Security</strong>: HTTPS, mixed content, certificate, headers.</li>
        <li><strong>Prioritised fix list</strong>: every finding with impact, effort and owner.</li>
        <li><strong>Appendix</strong>: CSVs of affected URLs.</li>
      </ol>
      <p>
        For what goes inside each section, see <Link href="/blog/technical-seo-audit-report">what a technical SEO audit report should include</Link>.
      </p>

      <h2 id="faster">Write the report faster</h2>
      <p>
        Most of the time in an audit goes on collecting and sorting findings, not writing them. RankFix&rsquo;s <Link href="/#free-check">free SEO check</Link> runs 297 checks on any page and already ranks each failed check by weight with a fix in plain language. Its PDF export makes a good appendix. A free account adds whole-site audits with issues grouped by type and affected URLs you can export as CSV. It also keeps the score history, so step 7 is mostly done for you.
      </p>
    </>
  );
}
