import Link from "next/link";

/** Targets: "technical seo audit report", "technical seo report". */
export default function Body() {
  return (
    <>
      <p className="lp-prose-lead">
        A technical SEO audit report tells you why search engines can or can&rsquo;t find, render and rank your pages, and what to fix first. A good one is short at the top and detailed underneath. It also orders the fixes by how much they matter, so you don&rsquo;t have to work through 500 warnings in no particular order.
      </p>
      <p>
        This guide covers what a technical SEO audit report should include, how to read one, and the mistakes that make reports useless. There&rsquo;s an example findings table you can copy, too.
      </p>

      <h2 id="what-it-is">What is a technical SEO audit report?</h2>
      <p>
        It&rsquo;s the written result of checking a website the way a search engine sees it. You crawl the pages, check how they respond, render them, measure their speed, and compare everything against what Google documents and recommends. The report turns those raw findings into decisions: what is broken, which pages are affected, how much it matters, and how to fix it.
      </p>
      <p>
        A technical report is different from a content or backlink audit. It doesn&rsquo;t judge whether your writing is good or who links to you. It asks a narrower question: <strong>is anything in how the site is built stopping good pages from being crawled, indexed and shown?</strong>
      </p>

      <h2 id="what-to-include">What a technical SEO audit report should include</h2>
      <p>These sections cover almost every site. Small sites can merge some of them; large sites usually need all of them.</p>

      <h3>1. Summary and health score</h3>
      <p>
        One page: an overall score, the three to five problems that matter most, and what fixing them should change. If the reader stops here, they should still know what to do on Monday. A score is useful for tracking change between audits. On its own it means little, so always say what is pulling it down.
      </p>

      <h3>2. Crawlability and indexation</h3>
      <p>The most important section, because problems here hide pages from search completely.</p>
      <ul>
        <li><strong>robots.txt:</strong> important sections blocked by accident, and CSS or JavaScript files blocked so pages can&rsquo;t render properly.</li>
        <li><strong>XML sitemaps:</strong> present, listed in robots.txt, and containing only indexable URLs that return 200. Sitemaps full of redirects or noindex pages waste crawling.</li>
        <li><strong>noindex tags and headers:</strong> pages you want in search carrying a <code>noindex</code>.</li>
        <li><strong>Canonical tags:</strong> missing, pointing to redirects or 404s, or contradicting the sitemap.</li>
        <li><strong>Status codes:</strong> 4xx and 5xx pages, soft 404s (an error page that returns 200), and redirect chains or loops.</li>
      </ul>

      <h3>3. Site structure and internal links</h3>
      <ul>
        <li>Broken internal links, and which pages link to them.</li>
        <li>Orphan pages: pages that no other page links to.</li>
        <li>Click depth: important pages more than three or four clicks from the homepage.</li>
        <li>Internal links that go through redirects instead of straight to the final URL.</li>
      </ul>

      <h3>4. Page speed and Core Web Vitals</h3>
      <p>
        Report field data (from real Chrome users) where it exists, and lab data where it doesn&rsquo;t. Google&rsquo;s &ldquo;good&rdquo; thresholds are <strong>Largest Contentful Paint up to 2.5&nbsp;s</strong>, <strong>Interaction to Next Paint up to 200&nbsp;ms</strong> and <strong>Cumulative Layout Shift up to 0.1</strong>. Group slow pages by template rather than listing them one by one: if every product page is slow, it&rsquo;s one fix, not 2,000.
      </p>

      <h3>5. Mobile</h3>
      <p>
        Google indexes the mobile version of your pages. Check the viewport tag, text size, tap targets, horizontal scrolling, and whether the mobile page has the same content and links as the desktop one.
      </p>

      <h3>6. HTTPS and security</h3>
      <p>
        HTTP should redirect to HTTPS in one step, there should be no mixed content, and the certificate shouldn&rsquo;t be close to expiry. Security headers such as HSTS belong here as well, even though they matter less for ranking than for safety.
      </p>

      <h3>7. On-page technical elements</h3>
      <p>
        Missing, duplicate or truncated titles and meta descriptions, missing or multiple H1s, missing image alt text, and thin pages. These are quick to fix and often affect many pages at once.
      </p>

      <h3>8. Structured data</h3>
      <p>
        Which schema types the site uses, whether the JSON-LD parses, and whether required properties are present for the rich results you want. Markup that describes content the page doesn&rsquo;t show belongs in the report as a risk.
      </p>

      <h3>9. International and duplicate versions</h3>
      <p>
        Hreflang errors (missing return links, wrong language codes), and duplicate hosts: <code>www</code> and non-<code>www</code>, or HTTP and HTTPS, both answering instead of redirecting to one.
      </p>

      <h3>10. A prioritised fix list</h3>
      <p>
        This is the part people actually use. Every issue gets the number of pages affected, its impact, the effort to fix it, and the fix itself, in plain language.
      </p>

      <h2 id="example">Example: what the findings table looks like</h2>
      <div className="lp-prose-table">
        <table>
          <thead>
            <tr>
              <th scope="col">Issue</th>
              <th scope="col">Pages</th>
              <th scope="col">Impact</th>
              <th scope="col">Effort</th>
              <th scope="col">Fix</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Product pages marked <code>noindex</code></td>
              <td>214</td>
              <td>High</td>
              <td>Low</td>
              <td>Remove the noindex from the product template</td>
            </tr>
            <tr>
              <td>Broken internal links (404)</td>
              <td>38</td>
              <td>Medium</td>
              <td>Low</td>
              <td>Update the links, or 301 the old URLs to their replacements</td>
            </tr>
            <tr>
              <td>LCP over 4&nbsp;s on mobile (blog template)</td>
              <td>120</td>
              <td>Medium</td>
              <td>Medium</td>
              <td>Serve the hero image in WebP at the right size and preload it</td>
            </tr>
            <tr>
              <td>Redirect chains (3+ hops)</td>
              <td>17</td>
              <td>Low</td>
              <td>Low</td>
              <td>Point each redirect straight at the final URL</td>
            </tr>
            <tr>
              <td>Duplicate title tags</td>
              <td>64</td>
              <td>Low</td>
              <td>Medium</td>
              <td>Write unique titles that lead with each page&rsquo;s main query</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Read it top to bottom. The first row would come first in the summary too, because 214 pages that can&rsquo;t be indexed outweigh every other row combined.
      </p>

      <h2 id="how-to-read">How to read a technical SEO report and decide what to fix</h2>
      <ol>
        <li>
          <strong>Fix whatever stops indexing first.</strong> Noindex on important pages, robots.txt blocks, server errors and broken canonicals. Nothing else matters for a page Google can&rsquo;t index.
        </li>
        <li>
          <strong>Then fix by template, not by page.</strong> One change to a template fixes every page built from it.
        </li>
        <li>
          <strong>Use impact &times; effort to order the rest.</strong> High impact and low effort first, low impact and high effort last, or never.
        </li>
        <li>
          <strong>Check against Search Console.</strong> A warning on pages with no impressions can wait. The same warning on your top landing pages can&rsquo;t.
        </li>
        <li>
          <strong>Re-audit after fixing.</strong> Confirm the fix is live, then compare clicks and impressions for those pages over the next four weeks.
        </li>
      </ol>

      <h2 id="mistakes">Common mistakes in technical SEO reports</h2>
      <ul>
        <li><strong>Exporting every warning a tool produces.</strong> 300 rows with no order is a to-do list nobody starts.</li>
        <li><strong>No &ldquo;why it matters&rdquo;.</strong> Developers fix things faster when they know what the problem costs.</li>
        <li><strong>No affected URLs.</strong> &ldquo;Some pages have duplicate titles&rdquo; can&rsquo;t be acted on; a list can.</li>
        <li><strong>Treating every warning as an error.</strong> A missing <code>Permissions-Policy</code> header and a site-wide noindex aren&rsquo;t the same kind of problem.</li>
        <li><strong>No baseline.</strong> Without a score and Search Console numbers from before, you can&rsquo;t show that the fixes worked.</li>
      </ul>

      <h2 id="how-often">How often should you run a technical SEO audit?</h2>
      <p>
        Run a full audit every quarter, and a quick one after every redesign, migration, CMS change or large content release. Those are the moments when templates change and noindex tags, redirects and canonicals break across hundreds of pages at once. Between audits, watch the Pages report in Google Search Console for sudden drops in indexed pages.
      </p>

      <h2 id="free-report">Get a free technical SEO report for any page</h2>
      <p>
        RankFix&rsquo;s <Link href="/#free-check">free SEO check</Link> runs 297 checks on any URL in about 15 seconds, with no sign-up. It covers indexation, speed and Core Web Vitals, mobile, security, structured data, links and on-page elements. It gives you a score out of 100 and lists every failed check with the fix. To audit every page of a site and track the score between audits, create a free account.
      </p>
      <p>
        If you write audit reports for clients, read the next guide: <Link href="/blog/how-to-write-a-technical-seo-audit-report">how to write a technical SEO auditing report that gets acted on</Link>.
      </p>
    </>
  );
}
