// Builds /guides/ — an index plus 6 SEO guide pages aimed at free search
// traffic. Static HTML, same visual style as just-passed.html. Re-run after
// editing GUIDES below. Does NOT touch sitemap.xml — run
// tools/build-centre-pages.mjs afterwards to regenerate it (it lists /guides/
// and each guide URL in its "core" array).
//
// Run: node tools/build-guides.mjs
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const SITE = "https://testnowcancellationsandswaps.co.uk";
const OUT = path.join(ROOT, "guides");

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const HEAD_TRACKING = `<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('consent', 'default', { 'ad_storage': 'denied', 'ad_user_data': 'denied', 'ad_personalization': 'denied', 'analytics_storage': 'denied', 'wait_for_update': 500 });
  (function () {
    var m = document.cookie.match('(^|;)\\\\s*tn_consent_v2\\\\s*=\\\\s*([^;]+)');
    if (m && m.pop() === 'yes') gtag('consent', 'update', { 'ad_storage': 'granted', 'ad_user_data': 'granted', 'ad_personalization': 'granted', 'analytics_storage': 'granted' });
  })();
  gtag('js', new Date());
  gtag('set', 'url_passthrough', true);
  gtag('config', 'AW-18364427323');
  gtag('config', 'G-THEHZYLS0C');
</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-18364427323"></script>
<script src="/assets/attribution.js"></script>`;

const STYLE = `<style>
  :root { --ink:#0A6B36; --ink-soft:#037434; --deep:#075229; --paper:#F5F0E6; --paper-warm:#EBE3D2; --accent:#C3135F; --pink:#FFB0D2; --muted:#58685F; --body:#24372C; --line:rgba(7,82,41,.18); }
  * { box-sizing:border-box; margin:0; padding:0; }
  body { font-family:'Inter Tight',system-ui,sans-serif; background:var(--paper); color:var(--body); line-height:1.6; font-size:17px; -webkit-font-smoothing:antialiased; overflow-wrap:break-word; }
  a { color:var(--ink); text-underline-offset:3px; }
  a:hover { color:var(--accent); }
  a:focus-visible, summary:focus-visible { outline:3px solid var(--accent); outline-offset:3px; border-radius:4px; }
  .wrap { max-width:760px; margin:0 auto; padding:0 20px; }
  header.top { background:var(--deep); color:#fff; padding:10px 0; }
  header.top a { color:#fff; text-decoration:none; font-weight:600; }
  header.top .wrap { max-width:1080px; display:flex; justify-content:space-between; align-items:center; gap:12px; }
  header.top .home { font-family:'Fraunces',serif; font-size:22px; font-weight:700; padding:8px 0; }
  header.top .home + a { background:var(--pink); color:#06381D; font-size:15px; padding:10px 16px; min-height:44px; display:inline-flex; align-items:center; border-radius:999px; }
  header.top .home + a:hover { background:#fff; }
  nav.crumbs { font-size:14px; color:var(--muted); margin:26px 0 14px; }
  nav.crumbs a { color:var(--muted); display:inline-block; padding:4px 0; }
  h1, h2 { font-family:'Fraunces',Georgia,serif; font-weight:700; font-variation-settings:'opsz' 40; color:var(--deep); text-wrap:balance; }
  h1 { font-size:clamp(34px,6.4vw,54px); line-height:1.05; letter-spacing:-.024em; margin:0 0 18px; }
  h2 { font-size:clamp(25px,3.4vw,31px); line-height:1.15; letter-spacing:-.015em; margin:52px 0 14px; }
  h3 { font-size:19px; line-height:1.3; margin:26px 0 6px; color:var(--deep); }
  p.byline { margin:0 0 22px !important; }
  p.lede { font-size:clamp(19px,2.4vw,22px); line-height:1.5; color:var(--deep); padding-bottom:26px; margin-bottom:18px; border-bottom:2px dashed rgba(7,82,41,.3); }
  p, ul, ol { margin-bottom:14px; }
  ul, ol { padding-left:22px; }
  li { margin:8px 0; padding-left:4px; }
  li::marker { color:var(--accent); font-weight:600; }
  ol.steps { list-style:none; padding:0; counter-reset:s; margin:22px 0; }
  ol.steps > li { counter-increment:s; position:relative; padding:4px 0 22px 58px; margin:0; min-height:66px; }
  ol.steps > li::before { content:counter(s); position:absolute; left:0; top:0; width:38px; height:38px; border-radius:50%; background:var(--deep); color:#fff; font-weight:600; font-size:17px; line-height:38px; text-align:center; }
  ol.steps > li:not(:last-child)::after { content:''; position:absolute; left:17px; top:46px; bottom:6px; width:4px; background:repeating-linear-gradient(180deg,rgba(7,82,41,.4) 0 10px,transparent 10px 18px); }
  .card { background:#fff; border-radius:18px; padding:22px 24px; margin:20px 0; box-shadow:0 1px 2px rgba(7,50,26,.06),0 10px 28px -14px rgba(7,50,26,.2); }
  .card.warm { background:var(--paper-warm); box-shadow:none; }
  .card > :last-child { margin-bottom:0; }
  .note { font-size:15px; color:var(--muted); }
  .cta { display:inline-flex; align-items:center; justify-content:center; text-align:center; background:var(--accent); color:#fff; font-weight:600; font-size:17px; line-height:1.25; text-decoration:none; padding:14px 26px; border-radius:999px; margin:10px 10px 6px 0; min-height:54px; }
  .cta:hover { background:#9E0C4B; color:#fff; }
  .cta.ghost { background:transparent; color:var(--ink); box-shadow:inset 0 0 0 1.5px var(--ink); }
  .cta.ghost:hover { background:var(--ink); color:#fff; }
  details { border-top:1px solid var(--line); }
  details:last-of-type { border-bottom:1px solid var(--line); }
  summary { font-weight:600; font-size:18px; line-height:1.35; cursor:pointer; list-style:none; display:flex; justify-content:space-between; align-items:center; gap:18px; padding:16px 0; min-height:58px; color:var(--deep); }
  summary::-webkit-details-marker { display:none; }
  summary::after { content:''; flex:none; width:14px; height:14px; background:linear-gradient(var(--accent),var(--accent)) center/14px 2px no-repeat,linear-gradient(var(--accent),var(--accent)) center/2px 14px no-repeat; }
  details[open] summary::after { background:linear-gradient(var(--accent),var(--accent)) center/14px 2px no-repeat; }
  details p { margin:0 0 18px !important; }
  table { width:100%; border-collapse:separate; border-spacing:0; font-size:16px; line-height:1.5; margin:18px 0; background:#fff; border-radius:16px; overflow:hidden; box-shadow:0 1px 2px rgba(7,50,26,.06),0 10px 28px -14px rgba(7,50,26,.2); }
  th, td { text-align:left; padding:13px 16px; border-bottom:1px solid var(--line); vertical-align:top; }
  tr:last-child td { border-bottom:0; }
  th { font-weight:600; color:#fff; background:var(--deep); }
  td:first-child { font-weight:600; color:var(--deep); }
  .grid { columns:2 220px; column-gap:24px; } .grid a { display:block; padding:8px 0; break-inside:avoid; }
  footer { margin:64px 0 0; padding:36px 0 44px; background:var(--deep); font-size:15px; color:#CFE0CE; }
  footer .wrap { max-width:1080px; }
  footer p { max-width:75ch; }
  footer a { color:#fff; margin-right:20px; display:inline-block; padding:8px 0; }
  footer a:hover { color:var(--pink); }
  @media (max-width:600px) {
    .cta { display:flex; width:100%; margin:10px 0; }
    h2 { margin-top:44px; }
    .card { padding:20px 18px; }
    th, td { padding:11px 10px; font-size:15px; }
    footer a { padding:10px 0; }
  }
  @media (prefers-reduced-motion:reduce) { * { transition:none !important; animation:none !important; } }
</style>`;

function shell({ title, desc, slug, body, jsonld, ogTitle, ogDesc, modified = DATE, published = DATE }) {
  const url = slug ? `${SITE}/guides/${slug}.html` : `${SITE}/guides/`;
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
${HEAD_TRACKING}
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="article:published_time" content="${published}T09:00:00+01:00">
<meta property="article:modified_time" content="${modified}T09:00:00+01:00">
<meta property="article:author" content="TestNow">
<meta property="og:site_name" content="TestNow Cancellations &amp; Swaps">
<meta property="og:title" content="${esc(ogTitle || title)}">
<meta property="og:description" content="${esc(ogDesc || desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="https://testnowcancellationsandswaps.co.uk/og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(ogTitle || title)}"><meta name="twitter:description" content="${esc(ogDesc || desc)}"><meta name="twitter:image" content="https://testnowcancellationsandswaps.co.uk/og-image.png">
<link rel="icon" href="/favicon.ico"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Inter+Tight:wght@400;500;600&display=swap" rel="stylesheet">
${STYLE}
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join("\n")}
</head>
<body>
<header class="top"><div class="wrap"><a class="home" href="/">TestNow</a><a href="/#swap-form">Swap a test — free</a></div></header>
<main class="wrap">
${body}
</main>
<footer><div class="wrap">
  <p>TestNow is a free, independent service for UK learner drivers. It is not DVSA and has no official DVSA endorsement. General information only, correct to the best of our knowledge on the date published — always check gov.uk for the current rules.</p>
  <p style="margin-top:10px;"><a href="/">Home</a><a href="/test-centres/">All test centres</a><a href="/guides/">Guides</a><a href="/find-instructor.html">Find an instructor</a><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a><a href="/report-concern.html">Report a concern</a></p>
</div></footer>
</body>
</html>
`;
}

function breadcrumb(name, url) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "TestNow", item: SITE + "/" },
    { "@type": "ListItem", position: 2, name: "Guides", item: SITE + "/guides/" },
    { "@type": "ListItem", position: 3, name, item: url },
  ] };
}

function article(title, desc, url, datePublished, dateModified = datePublished) {
  return { "@context": "https://schema.org", "@type": "Article", headline: title, description: desc,
    author: { "@type": "Organization", name: "TestNow" }, publisher: { "@type": "Organization", name: "TestNow" },
    datePublished, dateModified, mainEntityOfPage: url };
}

function faqLd(faq) {
  return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
}

const DATE = "2026-09-24";
// House date style: "Thu 24 Sep 2026"
function fmtUK(iso) {
  const d = new Date(iso + "T12:00:00Z");
  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

const GUIDES = [
  {
    slug: "how-to-get-an-earlier-driving-test",
    updated: "2026-12-11",
    nav: "Get an earlier test",
    title: "Earlier driving test: how to get one legally (UK) | TestNow",
    desc: "How to get an earlier driving test in the UK. When earlier slots appear, why most centres have no waiting list, the 3 nearest centres rule, and swapping.",
    h1: "Earlier driving test: how to get one in the UK",
    lede: "To get an earlier driving test, check the official booking service for slots other learners give up, look at your 3 nearest test centres, or swap with a learner who has an earlier date. DVSA has no waiting list at most centres and there is no paid shortcut. Here is what works, the rules that apply, and what to avoid.",
    body: `
<p class="note">Rules checked against GOV.UK in December 2026. TestNow is independent and is not DVSA.</p>

<h2>When earlier driving tests appear</h2>
<p>Earlier appointments come up when another learner changes or cancels their test. That can happen at any time of the day, on any day of the week. They are not saved up for one release time (<a href="https://www.gov.uk/guidance/driving-test-appointments-release-dates-and-finding-earlier-tests" target="_blank" rel="noopener">GOV.UK: release dates and finding earlier tests</a>).</p>
<p>New appointments are different. DVSA releases them at 6am every Monday, 24 weeks ahead. Those are far in the future, so Monday at 6am is not a special time to look for an <em>earlier</em> slot. GOV.UK says it plainly: "Earlier driving test appointments are not released at 6am on Mondays."</p>

<h2>No waiting list at most centres, no alerts, no help by phone</h2>
<ul>
  <li>There is no waiting list or cancellation list at most test centres.</li>
  <li>Some centres that do not open every day may offer to put your test "on hold". DVSA then looks for a date and emails you if it finds one.</li>
  <li>DVSA cannot notify you when an earlier appointment comes up.</li>
  <li>DVSA's phone agents cannot create new appointments, so calling does not get you an earlier test.</li>
</ul>
<p class="note">Source: <a href="https://www.gov.uk/guidance/driving-test-appointments-release-dates-and-finding-earlier-tests" target="_blank" rel="noopener">GOV.UK: release dates and finding earlier tests</a>.</p>

<h2>How to get an earlier test, step by step</h2>
<ol class="steps">
  <li><b>Check the official service yourself.</b> Sign in at <a href="https://www.gov.uk/change-driving-test" target="_blank" rel="noopener">gov.uk/change-driving-test</a> and look at the dates shown. Check at different times of day, because slots appear whenever someone else moves. GOV.UK asks you not to search over and over in a short time, and not to use more than one device at once (<a href="https://www.gov.uk/guidance/driving-test-appointments-release-dates-and-finding-earlier-tests" target="_blank" rel="noopener">source</a>).</li>
  <li><b>Look at your 3 nearest centres.</b> Since 9 June 2026 you can only move a booked test to one of the 3 centres nearest to where it is booked, or back to the centre you first booked (<a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">GOV.UK: 2026 booking rules</a>). A nearby centre may have different dates open. See our guide to <a href="/guides/change-driving-test-centre.html">changing your test centre</a>.</li>
  <li><b>Count your changes.</b> Since 31 March 2026 a car test booking can be changed 2 times. Changing the date and centre together counts as one change. After that, you must cancel and rebook (<a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">GOV.UK</a>). So do not spend a change on a small gain. See <a href="/guides/change-driving-test-date.html">how to change your driving test date</a>.</li>
  <li><b>Mind the notice period.</b> A change is free if you give at least 10 full working days' notice for a car test. Monday to Saturday count as working days. Sundays and public holidays do not (<a href="https://www.gov.uk/change-driving-test" target="_blank" rel="noopener">GOV.UK: change your driving test</a>).</li>
  <li><b>Swap with another learner.</b> If a learner has an earlier test and would take your date, DVSA can swap the two bookings by phone. You need to find that learner first. That is the part TestNow helps with.</li>
</ol>

<h2>The rules in one table</h2>
<table>
  <tr><th>Rule</th><th>What it says</th><th>Source</th></tr>
  <tr><td>Changes allowed (car)</td><td>2 per booking, since 31 March 2026</td><td><a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">GOV.UK</a></td></tr>
  <tr><td>Free change notice (car)</td><td>10 full working days. Monday to Saturday count</td><td><a href="https://www.gov.uk/change-driving-test" target="_blank" rel="noopener">GOV.UK</a></td></tr>
  <tr><td>Centres you can move to</td><td>The 3 nearest to where your test is booked, or the centre you first booked</td><td><a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">GOV.UK</a></td></tr>
  <tr><td>Who can change it</td><td>Only the learner, since 12 May 2026</td><td><a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">GOV.UK</a></td></tr>
  <tr><td>Waiting list or alerts</td><td>No waiting list at most centres. No alerts.</td><td><a href="https://www.gov.uk/guidance/driving-test-appointments-release-dates-and-finding-earlier-tests" target="_blank" rel="noopener">GOV.UK</a></td></tr>
  <tr><td>Slot-scanning bots and apps</td><td>Not allowed, since 12 May 2026</td><td><a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">GOV.UK</a></td></tr>
  <tr><td>Car test fee</td><td>£62 weekday. £75 evenings, weekends and bank holidays</td><td><a href="https://www.gov.uk/driving-test-cost" target="_blank" rel="noopener">GOV.UK</a></td></tr>
</table>

<h2>Should you cancel and rebook instead?</h2>
<p>Think hard first. If you cancel a car test with at least 10 full working days' notice, you get your fee back automatically (<a href="https://www.gov.uk/cancel-driving-test" target="_blank" rel="noopener">GOV.UK: cancel your driving test</a>). But you lose your date, and nothing promises an earlier one when you rebook. Before you cancel:</p>
<ul>
  <li>Check the dates at your 3 nearest centres.</li>
  <li>Check whether you still have a change left. If you do, changing keeps your booking while you look.</li>
  <li>Think about listing your test for a swap, so you keep a date while you wait for a match.</li>
</ul>
<p>Cancelling and rebooking is the route GOV.UK gives once you have used both changes.</p>

<h2>Swapping for an earlier date</h2>
<p>A swap exchanges your booking with another learner's. The GOV.UK rules (<a href="https://www.gov.uk/guidance/swapping-your-driving-test-with-another-learner-driver" target="_blank" rel="noopener">GOV.UK: swapping your driving test</a>):</p>
<ul>
  <li>You must both have the same type of test booking.</li>
  <li>The other test must be at your centre, one of the 3 nearest to it, or the centre you first booked. This must work for both of you.</li>
  <li>The swap must be requested at least 10 full working days before the earlier test.</li>
  <li>You both need at least one change left. The swap uses one change each.</li>
  <li>You both phone DVSA on <b>0300 200 1122</b>, option 2, on the same day. The line is open Monday to Friday, 8am to 5pm.</li>
</ul>
<p>Someone has to want your later date. Some learners might, for example if they need more lessons or a date that fits work. Full steps: <a href="/guides/swap-driving-test-date.html">how to swap your driving test date</a>.</p>

<h2>How TestNow helps (and what it can't do)</h2>
<div class="card warm">
  <ul>
    <li><b>Free.</b> Listing, matching and chat are free for learners. We never ask for money.</li>
    <li><b>Automatic matching.</b> You list the test you have and what you want. We pair you with a learner whose test fits what you want, and who wants what you have. Same test type only. The centre can be the one you want or one of its 3 nearest.</li>
    <li><b>Earlier means earlier.</b> If you ask for a test ASAP, within 2 weeks or within a month, by default we only pair you with a test on the same day as yours or earlier.</li>
    <li><b>Only tests that can still be swapped.</b> We do not list or match tests less than 13 working days away. That is DVSA's 10 days plus 3 spare.</li>
    <li><b>Anonymous chat.</b> The board shows only region, centre, test type, date and time. Chat uses set questions. Phone numbers and links can't be shared, and there is a Report button.</li>
    <li><b>A call plan.</b> Once you both agree, the chat gives you a plan for the DVSA calls and shows the other learner's booking reference to read out.</li>
  </ul>
  <p>We can't promise a match or an earlier test. It depends on other learners near you wanting to swap. We are not DVSA and we never touch your DVSA booking.</p>
</div>
<a class="cta" href="/#swap-form">List my test, free</a>
<a class="cta ghost" href="/test-availability.html">See tests learners have listed</a>

<h2>Avoid paid bots and "test finders"</h2>
<p>Since 12 May 2026, you are not allowed to use unofficial services that scan the booking service for appointments. That includes cancellation-finder sites and apps. DVSA can suspend your online access or cancel your booking (<a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">GOV.UK: 2026 booking rules</a>).</p>
<p>Only you are allowed to book, change, cancel or swap your own test. It is against the law for anyone else, including your instructor, to book a test for you (<a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">GOV.UK: 2026 booking rules</a>). Someone can still help you, as long as you are with them. Never give your licence number or card details to a site that is not GOV.UK.</p>
<div class="card"><b>Rule of thumb:</b> if someone wants money for a test date, walk away. Read <a href="/guides/driving-test-cancellation-scams.html">how these scams work</a> and how to report one.</div>

<h2>How long is the wait at my centre?</h2>
<p>DVSA publishes official waiting-time statistics on GOV.UK. Our guide to <a href="/guides/driving-test-waiting-times.html">driving test waiting times</a> explains where to find them. Our <a href="/test-centres/">test centre pages</a> and <a href="/test-availability.html">test availability page</a> show tests that learners have listed on TestNow. They are not DVSA's figures and not a measure of waits.</p>

<h2>Quick checklist</h2>
<ol class="steps">
  <li>Check the official service now and then, at different times of day. Use one device.</li>
  <li>Find your 3 nearest centres and check their dates too.</li>
  <li>Count your changes. You have 2 on a car test.</li>
  <li>Give at least 10 full working days' notice (Monday to Saturday count).</li>
  <li><a href="/#swap-form">List your test on TestNow</a> to look for a swap at the same time.</li>
  <li>Never pay anyone for a test date, and never use a slot-scanning app.</li>
</ol>
`,
    faq: [
      ["When do earlier driving test slots appear?", "Whenever another learner changes or cancels their test, at any time of the week. They are not released at 6am on Mondays. Monday 6am is when DVSA releases new appointments, 24 weeks ahead. Source: GOV.UK, Driving test appointments: release dates and finding earlier tests."],
      ["Is there a DVSA waiting list or cancellation alert?", "Not at most centres. GOV.UK says there is no waiting list or cancellation list at most test centres, and DVSA cannot notify you when earlier appointments come up. Some centres that do not open every day may offer to put your test on hold."],
      ["Will calling DVSA get me an earlier test?", "No. GOV.UK says DVSA's customer service agents cannot create new appointments. You call DVSA to complete a swap with another learner, not to find a new slot."],
      ["How often can I check for earlier tests without being blocked?", "GOV.UK asks you not to search the service repeatedly over a short period, and not to use more than one device at the same time. Using apps or sites that scan for slots is not allowed since 12 May 2026, and DVSA can suspend your online access or cancel your booking."],
      ["Can my driving instructor get me an earlier test?", "No. Since 12 May 2026 only the learner can book, change, cancel or swap their own test. Your instructor can still help you decide which nearby centres and dates make sense."],
      ["Should I cancel my test and rebook to get an earlier one?", "Usually only as a last resort. You get your fee back automatically if you cancel a car test with 10 full working days' notice, but you lose your date and an earlier one is not promised. If you still have a change left, changing or swapping keeps your booking."],
      ["Does TestNow cost anything, and can it promise an earlier test?", "TestNow is free for learners and never asks for money. It cannot promise an earlier test. It matches you with other learners who want to swap, and a match depends on who has listed near you."],
    ],
  },
  {
    slug: "driving-test-cancellation-scams",
    nav: "Spot a scam",
    title: "Driving test cancellation scams: how they work and how to report them | TestNow",
    desc: "Nobody can legally sell you a DVSA driving test date. How cancellation-selling and fake 'test finder' scams work, the red flags, and how to report one to Report Fraud and DVSA.",
    h1: "Driving test cancellation scams — what to watch for",
    lede: "If someone is offering to sell you a driving test date, it isn't a real DVSA booking. Here's how the scam works and what to do if you've been targeted.",
    body: `
<h2>The one fact that ends most of these scams</h2>
<p>A DVSA practical test booking is tied to the learner who booked it — their name, licence number and theory pass certificate. It can only be changed or swapped by DVSA itself, over the phone, with both learners confirming it directly. <b>Nobody else can hand you a test date, sell you one, or "release" one to you for a fee.</b> If a date changes hands for money outside that DVSA phone call, whatever you've bought isn't a genuine booking.</p>

<h2>How the scam usually works</h2>
<ul>
  <li><b>Fake availability.</b> A social media account, bot account, or website claims to have found you an earlier test and asks for payment upfront "to secure it."</li>
  <li><b>Licence-detail phishing.</b> You're asked for your driving licence number, theory pass certificate number, date of birth and card details on a site that isn't gov.uk — sold as necessary to "book on your behalf."</li>
  <li><b>Automated bots.</b> Some services run software that hammers the official cancellation checker faster than a person can and resell the slots it finds, charging learners who are desperate to move their date. Since May 2026, DVSA has explicitly banned this kind of third-party booking activity — only the learner can book or manage their own test.</li>
  <li><b>Take the money, vanish.</b> In the worst cases, no test ever existed. You've simply paid a stranger and received nothing.</li>
</ul>

<h2>Red flags</h2>
<div class="card warm">
  <ul>
    <li>Anyone asking for payment to "get you" or "hold" a test date.</li>
    <li>Pressure to act immediately ("only available for the next 10 minutes").</li>
    <li>A request for your full licence number and theory pass number before you've agreed anything.</li>
    <li>Contact through unofficial channels — random DMs, WhatsApp groups, Facebook Marketplace listings for "driving test slots".</li>
    <li>A website that isn't gov.uk asking you to log in with your driving licence details.</li>
  </ul>
</div>

<h2>What's actually legal</h2>
<p>Two learners can swap their own already-booked tests, for free, by each phoning DVSA on the same day — see our <a href="/guides/swap-driving-test-date.html">step-by-step swap guide</a>. TestNow exists to help you find that other learner; we never touch your DVSA account, never charge you, and the swap itself only ever happens when both of you call DVSA directly, separately, on the same day, on 0300 200 1122.</p>
<a class="cta" href="/#swap-form">Find a free, legitimate swap</a>

<h2>How to report a scam</h2>
<ol class="steps">
  <li><b>Report Fraud</b> (formerly Action Fraud) — the national reporting service for fraud and cyber crime in England, Wales and Northern Ireland: <a href="https://www.reportfraud.police.uk/" target="_blank" rel="noopener">reportfraud.police.uk</a> or 0300 123 2040. In Scotland, call Police Scotland on 101.</li>
  <li><b>DVSA</b> — report unofficial booking services or suspected fraud directly to DVSA via <a href="https://www.gov.uk/contact-dvsa" target="_blank" rel="noopener">gov.uk/contact-dvsa</a>.</li>
  <li><b>The platform it happened on</b> — report the account or listing to Facebook, Instagram, TikTok or WhatsApp so others don't fall for the same one.</li>
  <li>If you've shared card details, contact your bank immediately to flag the transaction.</li>
</ol>
<div class="card"><b>On TestNow specifically:</b> if anyone in a TestNow chat asks you for money, a phone number, or your licence details outside the DVSA call itself, use the <b>Report</b> button in the chat. We remove contact details automatically and investigate every report.</div>
`,
    faq: [
      ["Can someone legally sell me their driving test slot?", "No. A DVSA test booking belongs to the learner who booked it and can only be moved by DVSA itself, with both people confirming by phone. Any exchange of money for a 'slot' outside that process is not a real transfer and is very likely a scam."],
      ["Is it a scam if a website says it can book me an earlier test for a fee?", "Since DVSA's May 2026 rules, only the learner can book or manage their own driving test — third-party booking services are explicitly against DVSA's terms. A paid site offering to do this for you is, at minimum, breaking those rules, and often has no real access to your booking at all."],
      ["I've already paid someone for a test date — what should I do?", "Contact your bank straightaway to see if the payment can be recovered or disputed, then report it to Report Fraud (reportfraud.police.uk or 0300 123 2040; Police Scotland on 101 in Scotland) and to DVSA via gov.uk/contact-dvsa."],
      ["How is TestNow different from a scam 'test finder'?", "TestNow never charges learners, never handles payments, and never touches your DVSA account. It's a board where learners list the test they have and find another learner to swap with — the swap itself always happens on a direct call to DVSA, with both of you confirming it yourselves."],
    ],
  },
  {
    slug: "swap-driving-test-date",
    updated: "2026-12-22",
    nav: "How a swap works",
    title: "Swap your driving test date with another learner | TestNow",
    desc: "How a driving test date swap works. DVSA's swap rules, what to have ready, the same-day phone calls, and how to find a swap partner free.",
    h1: "How to swap your driving test date with another learner",
    lede: "To swap your driving test date, you need a learner who has a test you want and wants yours. You both phone DVSA on the same day, and DVSA swaps the two bookings. A swap uses one of your 2 changes and must be asked for at least 10 full working days before the earlier test. Here is every step, the rules, and how TestNow helps you find a partner.",
    body: `
<p class="note">Rules checked against GOV.UK in December 2026. TestNow is independent and is not DVSA.</p>

<h2>What a driving test swap is</h2>
<p>A swap exchanges two existing test bookings between two learners. You take their date, time and centre. They take yours. DVSA makes the swap when you both phone it (<a href="https://www.gov.uk/guidance/swapping-your-driving-test-with-another-learner-driver" target="_blank" rel="noopener">GOV.UK: swapping your driving test with another learner driver</a>).</p>
<table>
  <tr><th></th><th>What happens</th><th>Uses a change?</th></tr>
  <tr><td>Change</td><td>You pick a new date or centre from those shown online</td><td>Yes, one</td></tr>
  <tr><td>Swap</td><td>You take another learner's exact booking and they take yours</td><td>Yes, one each</td></tr>
  <tr><td>Cancel</td><td>You give up your booking. Fee back automatically with 10 full working days' notice</td><td>No, but you lose your date</td></tr>
</table>
<p class="note">Sources: <a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">2026 booking rules</a>, <a href="https://www.gov.uk/cancel-driving-test" target="_blank" rel="noopener">cancel your driving test</a>.</p>

<h2>Is swapping a driving test legal?</h2>
<p>Yes. GOV.UK has its own guide to swapping with another learner. Since 12 May 2026, only the learner can change, cancel or swap their own test. GOV.UK says: "Only you are allowed to change, cancel or swap your own driving test." Your driving instructor cannot do it for you (<a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">GOV.UK: 2026 booking rules</a>).</p>
<p>Each learner makes their own call to DVSA. Swaps can't be done by email or webchat.</p>

<h2>DVSA's swap rules</h2>
<table>
  <tr><th>Rule</th><th>What GOV.UK says</th></tr>
  <tr><td>Test type</td><td>Same type only. Weekday with weekday. Evening, weekend or bank holiday with the same. Extra-time tests with extra-time tests. Extended tests for disqualified drivers only with the same kind of extended test.</td></tr>
  <tr><td>Test centre</td><td>The other test must be at your centre, one of the 3 nearest to it, or the centre you first booked. This must work for both of you.</td></tr>
  <tr><td>Notice</td><td>At least 10 full working days before the earlier test. Monday to Saturday count. Sundays and public holidays don't.</td></tr>
  <tr><td>Changes</td><td>You both need at least one of your 2 changes left. The swap uses one each.</td></tr>
  <tr><td>Calls</td><td>You both call 0300 200 1122, option 2, on the same day. Monday to Friday, 8am to 5pm.</td></tr>
</table>
<p class="note">Source: <a href="https://www.gov.uk/guidance/swapping-your-driving-test-with-another-learner-driver" target="_blank" rel="noopener">GOV.UK: swapping your driving test</a>.</p>

<h2>What you need for the call</h2>
<div class="card">
  <ul>
    <li>Your driving licence number.</li>
    <li>Your own booking reference and the other learner's booking reference.</li>
    <li>The payment card used to book the test. You don't need it if your instructor booked before 12 May 2026.</li>
    <li>The date, time and centre of your test and of the test you are swapping to.</li>
    <li>Details of any driving tests you have taken before.</li>
  </ul>
  <p class="note">Source: <a href="https://www.gov.uk/guidance/swapping-your-driving-test-with-another-learner-driver" target="_blank" rel="noopener">GOV.UK</a>. Share only your booking reference with the other learner. Never give them your licence number, card details, address, phone number or email.</p>
</div>

<h2>How to swap your test, step by step</h2>
<ol class="steps">
  <li><b>Check you can swap.</b> You need a live booking, at least one change left, and enough notice before the earlier test.</li>
  <li><b>Find a partner.</b> This is the hard part. <a href="/#swap-form">List your test on TestNow</a> and we match you automatically, or browse the <a href="/#board">live board</a> and request a test you like.</li>
  <li><b>Agree the details.</b> Confirm the exact date, time, centre and test type of both tests. Check you both have a change left.</li>
  <li><b>Agree who calls first, and when.</b> Pick a weekday. Plan to make both calls early in the day.</li>
  <li><b>Learner 1 calls DVSA.</b> Ring 0300 200 1122 and choose option 2. Give your details and the other learner's booking reference.</li>
  <li><b>Learner 2 calls the same day.</b> Call by 4pm. The request expires at the end of the day. If learner 2 does not call, DVSA won't tell learner 1, so agree the timing in advance.</li>
  <li><b>Check your email.</b> Each learner gets an email with their new booking details once the swap is complete. Then tell your instructor.</li>
</ol>
<p class="note">Source: <a href="https://www.gov.uk/guidance/swapping-your-driving-test-with-another-learner-driver" target="_blank" rel="noopener">GOV.UK: swapping your driving test</a>.</p>

<h2>Why a swap might not go through</h2>
<p>Most failed swaps break one of the rules above. Check these before anyone calls:</p>
<ul>
  <li>The two tests are different types, for example weekday and weekend.</li>
  <li>The centre rule does not work for one of you.</li>
  <li>There are fewer than 10 full working days before the earlier test.</li>
  <li>One of you has already used both changes.</li>
  <li>The second learner did not call on the same day, so the request expired.</li>
  <li>One of you changed your test after learner 1 called. That cancels the request.</li>
  <li>The details given in the two calls did not match.</li>
</ul>
<p>A request that is still open must be completed, or left to expire, before either of you can start a new swap.</p>
<p>If you are not sure where you stand after the calls, check your booking at <a href="https://www.gov.uk/change-driving-test" target="_blank" rel="noopener">gov.uk/change-driving-test</a> before you plan lessons.</p>

<h2>How to find a swap partner</h2>
<p>You can ask around in groups on social media, but that usually means sharing your phone number with strangers. It also makes you an easy target for people selling fake test dates. Read <a href="/guides/driving-test-cancellation-scams.html">how test date scams work</a>.</p>
<p>TestNow is built for this one job. You list the test you have and the test you want. We look for a learner going the other way.</p>

<h2>How TestNow helps</h2>
<div class="card warm">
  <ul>
    <li><b>Free.</b> Listing, matching and chat are free for learners. We never ask for money.</li>
    <li><b>Quick to list.</b> Under two minutes, no sign-up, and no booking reference needed to list.</li>
    <li><b>Automatic matching.</b> We match on centre, date and test type, for both of you. We only pair two tests at the same centre, or at centres that are each among the other's 3 nearest. Same test type only. Or request a test from the board and its owner decides.</li>
    <li><b>Earlier means earlier.</b> If you ask for a test ASAP, within 2 weeks or within a month, by default we only pair you with a test on the same day as yours or earlier.</li>
    <li><b>Later means later.</b> Not ready yet? Choose "Later date, I need more time" and we only pair you with a test at least a week after yours. See <a href="/guides/swap-for-a-later-driving-test.html">getting a later date</a>.</li>
    <li><b>Only swappable tests.</b> We do not list or match tests less than 13 working days away. That is DVSA's 10 days plus 3 spare.</li>
    <li><b>Anonymous chat.</b> The board never shows your name, email or phone. Chat uses set questions. Phone numbers and links can't be shared, and there is a Report button.</li>
    <li><b>A lock on every chat.</b> The chat asks for your 8-digit booking reference, which locks it to you, so a copied link cannot open it after that. Links stop working 48 hours after a chat closes.</li>
    <li><b>Guided checks.</b> Six short steps confirm the reference, date, time, centre, test type, and that you have 1 of your 2 changes left.</li>
    <li><b>A call plan.</b> It shows who calls first, that the other learner calls the same day (ideally by 4pm), DVSA's opening hours, and the other learner's booking reference to read out.</li>
  </ul>
  <p><b>We don't:</b> log in to your DVSA account, make the call for you, or promise a match. TestNow is not affiliated with DVSA.</p>
</div>
<a class="cta" href="/#swap-form">List my test, free</a>
<a class="cta ghost" href="/#board">Browse the live board</a>
<a class="cta ghost" href="/test-availability.html">See tests by centre</a>

<h2>If you can't find a match yet</h2>
<p>Matches depend on how many learners near you want to swap. To widen your chances:</p>
<ul>
  <li>Accept any of your 3 nearest centres. See <a href="/guides/change-driving-test-centre.html">changing your test centre</a>.</li>
  <li>Be flexible on the date if you can.</li>
  <li>If you could do with more time, ask for a later date. Most learners want an earlier one, so a later-date listing is often easier to match.</li>
  <li>Keep checking the official booking service at the same time. See <a href="/guides/how-to-get-an-earlier-driving-test.html">how to get an earlier driving test</a>.</li>
  <li>Browse <a href="/test-centres/">tests by centre</a> to see what learners near you have listed.</li>
</ul>
`,
    faq: [
      ["Is it legal to swap driving tests with another learner?", "Yes. GOV.UK has a guide to swapping your driving test with another learner driver. Each learner must make their own call to DVSA. Since 12 May 2026 nobody else, including an instructor, can do it for you."],
      ["How do I swap my driving test date?", "Find a learner with the same type of test who wants your date and has one you want. Agree the details, then both phone DVSA on 0300 200 1122, option 2, on the same day. Learner 2 should call by 4pm. You each get an email with the new details once it is done."],
      ["How much notice does DVSA need for a swap?", "The swap must be requested at least 10 full working days before the earlier of the two tests. Monday to Saturday count as working days. Sundays and public holidays do not."],
      ["Does a swap use one of my changes?", "Yes. A swap uses one change for each learner, and you both need at least one of your 2 allowed changes left."],
      ["What do I need ready when I call DVSA?", "Your licence number, your booking reference, the other learner's booking reference, the card used to book (not needed if your instructor booked before 12 May 2026), the date, time and centre of both tests, and details of any previous driving tests."],
      ["Can I swap a weekday test for a weekend test?", "No. You can only swap with a learner who has the same type of test booking. Weekday swaps with weekday, and evening, weekend or bank holiday with the same."],
      ["Do I give the other learner my licence number?", "No. You only need each other's booking reference. Never share your licence number, card details, address, phone or email."],
      ["Does it cost anything to swap?", "TestNow is free for learners and never asks for money. GOV.UK does not list a separate fee for a swap."],
    ],
  },
  {
    slug: "swap-for-a-later-driving-test",
    published: "2026-12-22",
    nav: "Need more time?",
    title: "Not ready for your driving test? Get a later date | TestNow",
    desc: "Not ready for your driving test? How to move it to a later date yourself, or swap it free with a learner who wants your earlier date.",
    h1: "Not ready for your driving test? How to get a later date",
    lede: "If your test is coming up too soon, you do not have to cancel and start again. You can move it yourself on GOV.UK, or swap it with a learner who wants your earlier date. Here is how both work and which to try first.",
    body: `
<p class="note">Rules checked against GOV.UK in December 2026. TestNow is independent and is not DVSA.</p>

<h2>First, check the notice period</h2>
<p>DVSA needs at least <b>10 full working days'</b> notice to change or swap a car test. Monday to Saturday count. Sundays and public holidays don't. Inside that window you can't move the test, so act as soon as you and your instructor think you need more time.</p>

<h2>Option 1: move it yourself on GOV.UK</h2>
<p>You can change your own test at <a href="https://www.gov.uk/change-driving-test" target="_blank" rel="noopener">gov.uk/change-driving-test</a>, free. Sign in with your driving licence number and booking reference and pick from the dates shown.</p>
<div class="card">
  <ul>
    <li>It uses one of your <b>2 changes</b>.</li>
    <li>You can only pick your own centre or one of the <b>3 nearest</b> to it. See <a href="/guides/change-driving-test-centre.html">changing your test centre</a>.</li>
    <li>You choose from what is free on the day you look. The next free date can be a long way off.</li>
  </ul>
</div>
<p>If a date that suits you shows up there, take it. It is the quickest route. More detail: <a href="/guides/change-driving-test-date.html">how to change your driving test date</a>.</p>

<h2>Option 2: swap with a learner who wants your date</h2>
<p>Most learners are trying to get an <b>earlier</b> test. If yours is sooner than you would like, it is exactly what many of them are looking for. In a swap you take their later date and they take yours. DVSA makes the swap when you both phone it.</p>
<p>A swap is worth trying when the dates GOV.UK shows you are too far away, because you take a date another learner already holds.</p>
<table>
  <tr><th>Rule</th><th>What GOV.UK says</th></tr>
  <tr><td>Test type</td><td>Same type only. Weekday with weekday. Evening, weekend or bank holiday with the same.</td></tr>
  <tr><td>Test centre</td><td>The other test must be at your centre, one of the 3 nearest to it, or the centre you first booked. This must work for both of you.</td></tr>
  <tr><td>Notice</td><td>At least 10 full working days before the earlier test.</td></tr>
  <tr><td>Changes</td><td>You both need at least one of your 2 changes left. The swap uses one each.</td></tr>
  <tr><td>Calls</td><td>You both call 0300 200 1122, option 2, on the same day. Monday to Friday, 8am to 5pm.</td></tr>
</table>
<p class="note">Source: <a href="https://www.gov.uk/guidance/swapping-your-driving-test-with-another-learner-driver" target="_blank" rel="noopener">GOV.UK: swapping your driving test with another learner driver</a>. Full steps: <a href="/guides/swap-driving-test-date.html">how a swap works</a>.</p>

<h2>How to list your test for a later date on TestNow</h2>
<ol class="steps">
  <li><b>List your test.</b> It takes under two minutes and is free. No sign-up.</li>
  <li><b>Choose "Later date, I need more time".</b> We then only match you with a test at least a week later than yours.</li>
  <li><b>We look for a partner.</b> Same type of test, at your centre or one close enough for DVSA to swap for both of you.</li>
  <li><b>Agree it in the chat.</b> The chat is anonymous. You only share your booking reference when you are both ready.</li>
  <li><b>Both phone DVSA on the same day.</b> You each get an email with your new booking once the swap is done.</li>
</ol>
<a class="cta" href="/?want=later#swap-form">List my test for a later date, free</a>
<a class="cta ghost" href="/#board">Browse the live board</a>
<p><b>We don't:</b> log in to your DVSA account, make the call for you, or promise a match. Keep checking GOV.UK at the same time.</p>

<h2>For driving instructors</h2>
<p>If a pupil is not ready, their test date can help another learner instead of being wasted. Since 12 May 2026 only the learner can change or swap their own test, so they make the call to DVSA themselves. You can point them to this page, or list the test with them from the <a href="/#swap-form">swap form</a>.</p>
`,
    faq: [
      ["Can I swap my driving test for a later date?", "Yes. A swap exchanges two bookings, so if another learner holds a later test and wants your earlier one, you can swap. Both tests must be the same type, the test centres must work for both of you under DVSA's rules, and you both phone DVSA on 0300 200 1122, option 2, on the same day."],
      ["How much notice do I need to move my test to a later date?", "At least 10 full working days before the test, whether you change it yourself or swap. Monday to Saturday count as working days. Sundays and public holidays do not."],
      ["Does moving my test use one of my changes?", "Yes. Changing the date yourself uses one of your 2 changes. A swap uses one change for each learner."],
      ["Is it better to change the date myself or to swap?", "Look on GOV.UK first. If a date that suits you is free, changing it yourself is quickest. A swap is worth trying when the free dates are too far away, because you take a date another learner already holds."],
      ["Can my instructor move my test for me?", "No. Since 12 May 2026 only the learner can change, cancel or swap their own test."],
      ["Does it cost anything?", "Changing your test on GOV.UK is free with enough notice. TestNow is free for learners and never asks for money."],
    ],
  },
  {
    slug: "driving-test-waiting-times",
    nav: "Waiting times",
    title: "UK driving test waiting times explained | TestNow",
    desc: "Why DVSA practical test waiting times vary so much by centre, where to check the official figures, and how to see live tests listed near you right now.",
    h1: "Driving test waiting times, explained",
    lede: "Waits of several months are common at busy UK test centres. Here's why, where the official figures live, and how to see what's actually available near you today.",
    body: `
<h2>Why waits vary so much by centre</h2>
<p>DVSA's practical test waiting times depend on examiner capacity at each individual centre versus local demand — busy urban centres in big cities often have longer average waits than smaller or rural ones nearby, sometimes by months, even a short drive apart. Waits also shift over the year as demand and staffing change, so a centre that's quiet this month may not be next month.</p>

<h2>Where to check the official figures</h2>
<p>DVSA publishes driving test waiting times by test centre as an official dataset on gov.uk. Because these figures are updated periodically by DVSA rather than in real time, always check the current release on gov.uk directly rather than relying on an old screenshot or a third-party summary:</p>
<div class="card"><a href="https://www.gov.uk/government/statistical-data-sets/driving-test-and-theory-test-data-cars" target="_blank" rel="noopener">gov.uk — Driving test statistics (DRT)</a> — DVSA's official waiting time and pass rate data by test centre.</div>

<h2>TestNow's board isn't the official figures — here's what it is</h2>
<p>Our <a href="/test-availability.html">live test availability page</a> and <a href="/test-centres/">test centre pages</a> show tests that learners have actually listed on TestNow, looking to swap — not DVSA's booking system and not an official wait-time measure. Think of it as a live snapshot of who's currently looking to move their date at each centre, useful alongside the official DVSA figures, not instead of them.</p>
<a class="cta" href="/test-availability.html">See live tests by centre</a>
<a class="cta ghost" href="/test-centres/">Browse all test centres</a>

<h2>What actually shortens your wait</h2>
<ul>
  <li><b>Check DVSA's cancellation list</b> regularly on gov.uk — cancelled slots appear at random as other learners change or cancel their own tests.</li>
  <li><b>Widen your accepted centres.</b> Since 9 June 2026, DVSA only lets you move a test to one of your three nearest centres, so it's worth knowing which three that actually is — see <a href="/guides/change-driving-test-centre.html">changing your test centre</a>.</li>
  <li><b>Swap with another learner</b> going the opposite direction to you — see <a href="/guides/swap-driving-test-date.html">how a swap works</a>.</li>
</ul>
<p class="note">Full rundown of every legitimate option: <a href="/guides/how-to-get-an-earlier-driving-test.html">how to get an earlier driving test</a>.</p>
`,
    faq: [
      ["Where are the official DVSA waiting times published?", "DVSA publishes driving test statistics, including waiting times by test centre, on gov.uk under 'Driving test statistics (DRT)'. Always check the current release there rather than an old screenshot."],
      ["Is TestNow's board the same as DVSA's official waiting times?", "No. TestNow shows tests learners have listed on our board looking to swap — a live snapshot of demand, not DVSA's official waiting-time statistics or its booking system."],
      ["Why is one test centre so much busier than one nearby?", "Waits depend on each centre's examiner capacity against local demand, which can differ sharply even between centres a short drive apart, and can shift over time as staffing and demand change."],
      ["Does swapping actually get me a shorter wait?", "It can — if you find a learner who's booked earlier at a centre you'd accept and wants your later date instead, DVSA can swap you over the phone. It depends on finding a matching learner, which is what TestNow helps with."],
    ],
  },
  {
    slug: "change-driving-test-centre",
    updated: "2026-12-11",
    nav: "Change your centre",
    title: "Change driving test centre or location: UK rules | TestNow",
    desc: "How to change your driving test centre or location in the UK. The 3 nearest centres rule, your 2 changes, the notice needed, and fees.",
    h1: "How to change your driving test centre or location",
    lede: "You can change your driving test centre (your test location) on GOV.UK. It is free with at least 10 full working days' notice. Since 9 June 2026 you can only move a booked test to one of the 3 centres nearest to where it is booked, or back to the centre you first booked. Each change uses one of your 2 changes on a car test.",
    body: `
<p class="note">Rules checked against GOV.UK in December 2026. TestNow is independent and is not DVSA.</p>

<h2>The rules for changing your test centre</h2>
<table>
  <tr><th>Rule</th><th>What it says</th><th>Source</th></tr>
  <tr><td>Where you can move</td><td>Any of the 3 centres nearest to where your test is booked, or back to the centre you first booked. Since 9 June 2026.</td><td><a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">GOV.UK</a></td></tr>
  <tr><td>How many changes</td><td>2 for car tests, since 31 March 2026. Other test types keep 6.</td><td><a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">GOV.UK</a></td></tr>
  <tr><td>Date and centre together</td><td>Counts as one change.</td><td><a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">GOV.UK</a></td></tr>
  <tr><td>After your last change</td><td>You must cancel and rebook.</td><td><a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">GOV.UK</a></td></tr>
  <tr><td>Notice for a free change</td><td>10 full working days for car tests, 3 for other tests. Monday to Saturday count. Sundays and public holidays don't.</td><td><a href="https://www.gov.uk/change-driving-test" target="_blank" rel="noopener">GOV.UK</a></td></tr>
  <tr><td>Pricier or cheaper slot</td><td>Move to an evening, weekend or bank holiday slot and you pay the difference. Move to a cheaper slot and the difference is refunded.</td><td><a href="https://www.gov.uk/change-driving-test" target="_blank" rel="noopener">GOV.UK</a></td></tr>
  <tr><td>Who can change it</td><td>Only the learner, since 12 May 2026.</td><td><a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">GOV.UK</a></td></tr>
</table>
<p>Car test fees are £62 on a weekday and £75 for evenings, weekends and bank holidays (<a href="https://www.gov.uk/driving-test-cost" target="_blank" rel="noopener">GOV.UK: driving test cost</a>).</p>

<h2>What are my 3 nearest test centres?</h2>
<p>The rule is about the centre where your test is booked, not where you live. GOV.UK's wording is "any of the 3 centres nearest to where your test is booked" (<a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">source</a>). So if you booked a centre far from home, your 3 nearest are near that centre.</p>
<p>When you list a test on TestNow, the form shows the 3 nearest centres to the one you pick. Our <a href="/test-centres/">test centre pages</a> also list nearby centres. Treat both as a guide. The official booking service has the final say on which centres you can choose.</p>

<h2>How to change your test centre online</h2>
<ol class="steps">
  <li><b>Get your details ready.</b> You need your driving licence number and your test booking reference.</li>
  <li><b>Check the notice.</b> Count 10 full working days back from your current test. Monday to Saturday count.</li>
  <li><b>Check your changes.</b> You get 2 on a car test. Changing the date and centre in one go counts as one change.</li>
  <li><b>Sign in.</b> Go to <a href="https://www.gov.uk/change-driving-test" target="_blank" rel="noopener">gov.uk/change-driving-test</a>.</li>
  <li><b>Choose a new centre.</b> Pick one of the centres the service offers you.</li>
  <li><b>Pick a date.</b> Choose from the dates shown. Earlier dates appear when other learners change or cancel, so the list can differ later in the day.</li>
  <li><b>Pay any difference.</b> If you move from a weekday to an evening, weekend or bank holiday slot, you pay the difference.</li>
  <li><b>Tell your instructor.</b> They cannot make the change for you, but they need to know the new centre and date.</li>
</ol>

<h2>Can I go back to my original test centre?</h2>
<p>Yes. As well as your 3 nearest centres, you can move back to the centre you first booked (<a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">GOV.UK</a>). It still uses one of your changes.</p>
<p>If your booking was made before 9 June 2026, this means the centre it was booked at on 9 June, not where you first booked.</p>

<h2>What if my test is less than 10 working days away?</h2>
<p>You can still change it, but with less than 10 full working days' notice for a car test, GOV.UK says you have to pay for a new test. If you cannot find a date that works, you can cancel, but you only get a refund with the same notice. You can apply for a refund if the short notice was caused by illness or injury, a bereavement, a school or college exam, or a stolen licence (<a href="https://www.gov.uk/change-driving-test" target="_blank" rel="noopener">GOV.UK: change your driving test</a>). A swap also needs 10 full working days before the earlier test, so a swap will not help this close to the date either.</p>

<h2>Trade-offs of moving centre</h2>
<div class="card">
  <ul>
    <li><b>Different roads.</b> A new centre means new junctions, roundabouts and local hazards. A few lessons around the new centre help.</li>
    <li><b>Travel.</b> Think about how you will get there on the day, and how long it takes.</li>
    <li><b>Your instructor.</b> Check they cover the new area and are free on the new date.</li>
    <li><b>Cost.</b> A weekend or evening slot costs more than a weekday one.</li>
    <li><b>Changes.</b> Each move uses one of your 2 changes, so a small gain may not be worth it.</li>
  </ul>
</div>

<h2>Ask your instructor first</h2>
<p>Since 12 May 2026 instructors can no longer book, change or cancel tests for their pupils (<a href="https://www.gov.uk/guidance/changes-to-driving-test-booking-rules-in-2026" target="_blank" rel="noopener">GOV.UK</a>). But a good instructor knows the local centres, and whether you will be ready for an earlier date. Ask them before you spend a change.</p>

<h2>Change centre or swap?</h2>
<p>Changing means picking from the dates the booking service shows. See <a href="/guides/change-driving-test-date.html">how to change your driving test date</a>. Swapping means taking another learner's exact booking while they take yours. Both use one change. The same centre rule applies to a swap: the other test must be at your centre, one of its 3 nearest, or the centre you first booked, and this must work for both of you (<a href="https://www.gov.uk/guidance/swapping-your-driving-test-with-another-learner-driver" target="_blank" rel="noopener">GOV.UK: swapping your test</a>).</p>
<p>A swap helps when the dates you want are not showing online, but a learner at a nearby centre holds one. See <a href="/guides/swap-driving-test-date.html">how to swap your driving test date</a> and <a href="/guides/how-to-get-an-earlier-driving-test.html">how to get an earlier driving test</a>.</p>

<h2>How TestNow helps</h2>
<div class="card warm">
  <ul>
    <li><b>Free.</b> Listing, matching and chat are free for learners. We never ask for money.</li>
    <li><b>Nearby centres built in.</b> We match on your wanted centre or one of its 3 nearest, for both learners. You can also choose any centre in your region.</li>
    <li><b>Your choice of centres.</b> Set "exact centre only", or exclude centres you don't want. If you decline a match as "Wrong test centre", that centre is not offered to you again.</li>
    <li><b>Same test type only.</b> We only pair tests of the same type.</li>
    <li><b>Anonymous chat and a call plan.</b> Chat uses set questions and hides contact details. When you agree, you get a plan for the DVSA calls.</li>
  </ul>
  <p>We can't promise a match. It depends on who has listed near you. TestNow is not DVSA.</p>
</div>
<a class="cta" href="/#swap-form">List my test, free</a>
<a class="cta ghost" href="/test-centres/">Browse test centres</a>
<a class="cta ghost" href="/test-availability.html">See tests learners have listed</a>
<p class="note">Our centre pages show tests listed on TestNow. They are not DVSA's figures. For official waits, see <a href="/guides/driving-test-waiting-times.html">driving test waiting times</a>.</p>
`,
    faq: [
      ["Can I change my driving test location?", "Yes. Since 9 June 2026 you can move a booked test to any of the 3 centres nearest to where it is booked, or back to the centre you first booked. Source: GOV.UK, Changes to driving test booking rules in 2026."],
      ["How many times can I change my driving test centre?", "Car tests can be changed 2 times since 31 March 2026. Changing the date and centre together counts as one change. After that you must cancel and rebook. Other test types keep 6 changes."],
      ["How much notice do I need to change my test centre for free?", "At least 10 full working days for a car test, or 3 for other tests. Monday to Saturday count as working days. Sundays and public holidays do not."],
      ["Does changing my test centre cost anything?", "It is free with enough notice. If the new slot is an evening, weekend or bank holiday slot, you pay the difference. If it is cheaper, the difference is refunded. Car tests cost £62 on weekdays and £75 at evenings, weekends and bank holidays."],
      ["How do I know my 3 nearest test centres?", "They are the 3 centres nearest to where your test is booked, not to your home. The official booking service shows which centres you can pick. TestNow's form and centre pages show nearby centres as a guide."],
      ["Can I move my test back to my original centre?", "Yes. You can move back to the centre you first booked. It still uses one of your changes. If your booking was made before 9 June 2026, this means the centre it was booked at on 9 June, not where you first booked."],
      ["Can my driving instructor change my test centre for me?", "No. Since 12 May 2026 only the learner can book, change, cancel or swap their test. Your instructor can still help you choose."],
      ["Is changing centre the same as swapping?", "No. Changing means picking from the dates shown online. Swapping means taking another learner's booking while they take yours, done by phoning DVSA on the same day. Both use one change, and the same 3 nearest centres rule applies."],
    ],
  },
  {
    slug: "change-driving-test-date",
    nav: "Change your date",
    title: "How to change your driving test date | TestNow",
    desc: "How to change your DVSA practical test date yourself on the official booking service, the notice and change limits that apply, what to do when no dates suit, and swapping with another learner as a different route.",
    h1: "How to change your driving test date",
    lede: "You can move your test yourself on GOV.UK, for free. Here is how, what limits apply, and what to try when no suitable dates show.",
    body: `
<h2>Changing it yourself on GOV.UK</h2>
<p>You can change your own test date directly on <a href="https://www.gov.uk/change-driving-test" target="_blank" rel="noopener">gov.uk/change-driving-test</a>, free. Sign in with your driving licence number and your test booking reference, then pick from the dates shown. This is also where DVSA's own cancellation slots appear.</p>
<p>Do this yourself. Never hand your licence number and payment details to a paid "test finder" site to do it for you.</p>

<h2>What limits and notice periods apply</h2>
<div class="card">
  <ul>
    <li>Give DVSA at least <b>10 full working days'</b> notice of a change (Monday to Saturday count as working days).</li>
    <li>Two changes are currently allowed on a booking before you have to cancel and rebook from scratch.</li>
    <li>Since 9 June 2026, once your test is booked, DVSA only lets you move it to one of the <b>three test centres nearest</b> to your original one. See our guide on <a href="/guides/change-driving-test-centre.html">changing your test centre</a>.</li>
  </ul>
</div>
<p class="note">Rules can change, so check the current rules on <a href="https://www.gov.uk/change-driving-test" target="_blank" rel="noopener">GOV.UK</a> before you rely on them.</p>

<h2>What to do when no suitable dates show</h2>
<ul>
  <li><b>Check again regularly.</b> Cancellations appear at random as other learners change or cancel their tests, so checking a few times a week, especially early morning, tends to catch more than checking once.</li>
  <li><b>Look at your three nearest centres.</b> A nearby centre can have a different set of dates open.</li>
  <li><b>Ask your instructor.</b> They can't change your test for you, but they may know which local centres tend to have shorter waits.</li>
</ul>
<p class="note">Full rundown: <a href="/guides/how-to-get-an-earlier-driving-test.html">how to get an earlier driving test</a>.</p>

<h2>A different route: swap with another learner</h2>
<p>If a date change does not work out, you can swap with another learner instead. TestNow is a free board where learners list the test they have and what they would swap it for, and it matches you automatically. It is free for learners. TestNow does not make the change: the swap is made when learners phone DVSA on <b>0300 200 1122</b> (option 2, Mon to Fri, 8am to 5pm), and both of you must hold the same type of test. See <a href="/guides/swap-driving-test-date.html">how a swap works</a> for the full steps.</p>
<a class="cta" href="/#swap-form">List my test, free</a>
`,
    faq: [
      ["Can I change my driving test date myself?", "Yes. You can change your own test date on gov.uk/change-driving-test, free, using your licence number and booking reference."],
      ["How much notice do I need to give to change my test?", "At least 10 full working days' notice for a car test (Monday to Saturday count as working days). Check the current rules on GOV.UK before you rely on this."],
      ["How many times can I change my test?", "Two changes are currently allowed on a booking before you need to cancel it and rebook from scratch."],
      ["Is a swap the same as changing my date?", "No. Changing your date means picking from the dates DVSA shows. A swap means exchanging your exact date with another learner, and it is made when learners phone DVSA on 0300 200 1122. TestNow is free for learners and does not make the change itself."],
    ],
  },
  {
    slug: "what-to-do-after-passing-your-driving-test",
    nav: "Just passed?",
    title: "What to do after passing your driving test | TestNow",
    desc: "Just passed your UK driving test? The essentials for your first week — licence, insurance, and what to do next.",
    h1: "What to do after passing your driving test",
    lede: "Congratulations. Here's the short version of what matters in the first week — the full detail, including what insurance actually costs, is one click away.",
    body: `
<h2>The essentials, fast</h2>
<ol class="steps">
  <li><b>Your licence.</b> If you handed in your provisional, your full licence arrives by post in about three weeks; if you kept it, you apply yourself. Either way, you can drive immediately using your pass certificate.</li>
  <li><b>Insurance before you drive.</b> A learner policy usually ends the moment you pass — check the car you're about to drive is actually insured for you as a full licence holder before you set off.</li>
  <li><b>Stay under 6 points for two years.</b> Under the New Drivers Act, reaching 6 penalty points within two years of passing revokes your licence and you're back to a provisional, retaking both tests.</li>
</ol>

<h2>The part that catches new drivers out: cost</h2>
<p>New-driver insurance is expensive because insurers have no claims history to price against — the car's insurance group, where it's parked overnight, your mileage and how you pay all move the price significantly. Our full guide breaks down each type of cover, what actually reduces the price, and what's worth doing in your first month.</p>
<a class="cta" href="/just-passed.html">Read the full first-week guide</a>

<h2>Still helping someone else get there?</h2>
<p>If a friend or family member is still waiting on their own test, they can swap their date with another learner for free — no fees, no middlemen, arranged properly through DVSA. See <a href="/guides/swap-driving-test-date.html">how a swap works</a>.</p>
<a class="cta ghost" href="/#swap-form">Swap a driving test — free</a>
`,
    faq: [
      ["Can I drive alone straight after passing?", "Yes, as soon as you pass you can drive unaccompanied — but only in a car that's actually insured for you to drive. Learner policies usually end the moment you pass, so check your cover first."],
      ["Why is insurance so expensive right after passing?", "Insurers price on claims history, and a newly qualified driver has none yet. The car's insurance group, where it's kept overnight, your mileage and how you pay all move the price — see the full guide for what actually helps."],
      ["What happens if I get 6 points in my first two years?", "Under the New Drivers Act, reaching 6 penalty points within two years of passing revokes your licence — you go back to a provisional and have to pass both tests again."],
      ["Do I need to do anything with DVLA myself?", "Only if you kept your provisional licence rather than handing it to the examiner — in that case you apply to DVLA yourself. If the examiner sent it off, your full licence just arrives by post."],
    ],
  },
];

function guideBody(g) {
  return `
<nav class="crumbs"><a href="/">TestNow</a> › <a href="/guides/">Guides</a> › ${esc(g.nav)}</nav>
<h1>${esc(g.h1)}</h1>
<p class="byline" style="font-size:14px;color:#5b6b61;margin:-6px 0 14px;">Published <time datetime="${g.published || DATE}">${fmtUK(g.published || DATE)}</time>${g.updated ? ` · Updated <time datetime="${g.updated}">${fmtUK(g.updated)}</time>` : ""} · by TestNow</p>
<p class="lede">${g.lede}</p>
${g.body}
<h2>Questions</h2>
${g.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p style="margin-top:8px;">${a}</p></details>`).join("\n")}
`;
}

function guidePage(g) {
  const url = `${SITE}/guides/${g.slug}.html`;
  const jsonld = [breadcrumb(g.nav, url), article(g.title, g.desc, url, g.published || DATE, g.updated || g.published || DATE), faqLd(g.faq)];
  return shell({ title: g.title, desc: g.desc, slug: g.slug, body: guideBody(g), jsonld, modified: g.updated || g.published || DATE, published: g.published || DATE });
}

function indexPage() {
  const url = `${SITE}/guides/`;
  const body = `
<nav class="crumbs"><a href="/">TestNow</a> › Guides</nav>
<h1>Driving test guides</h1>
<p class="lede">Plain-English guides for UK learner drivers — getting an earlier test, avoiding scams, swapping your date, waiting times, changing centre, and what to do once you've passed.</p>
<div class="card">
${GUIDES.map((g) => `<p style="margin:10px 0;"><a href="/guides/${g.slug}.html"><b>${esc(g.nav === g.h1 ? g.h1 : g.h1)}</b></a><br><span class="note">${esc(g.desc.split(".")[0])}.</span></p>`).join("\n")}
</div>
<a class="cta" href="/#swap-form">List my test — free</a>
<a class="cta ghost" href="/test-centres/">Browse test centres</a>
`;
  const jsonld = [breadcrumb("Guides", url)];
  return shell({ title: "Driving test guides for UK learners | TestNow", desc: "Free, plain-English guides for UK learner drivers: getting an earlier test, avoiding cancellation scams, swapping your date, waiting times, changing test centre, and what to do after passing.", slug: "", body, jsonld });
}

fs.mkdirSync(OUT, { recursive: true });
for (const g of GUIDES) fs.writeFileSync(path.join(OUT, `${g.slug}.html`), guidePage(g));
fs.writeFileSync(path.join(OUT, "index.html"), indexPage());
console.log(`built ${GUIDES.length} guide pages + index in /guides/`);
