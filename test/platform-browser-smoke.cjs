/* Run against the production Jekyll output: node test/platform-browser-smoke.cjs [site-dir].
 * Screenshots and a machine-readable report are retained by the deploy workflow.
 * No external form submission or modification of published datasets is performed.
 */
const assert = require('node:assert/strict');
const caseDetails = require('../_data/case_details.json');
const openAccessPDFs = require('../_data/open_access_pdfs.json');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

const site = path.resolve(process.argv[2] || '_site');
require('./atlas-documentation.cjs')(site);
const artifacts = path.resolve('test-results/platform-smoke');
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.json':'application/json', '.xml':'application/xml', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.gif':'image/gif', '.woff':'font/woff', '.woff2':'font/woff2', '.ttf':'font/ttf', '.csv':'text/csv', '.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.zip':'application/zip', '.pdf':'application/pdf' };
function localFile(url) {
  const pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  let file = path.resolve(site, '.' + pathname);
  if (file !== site && !file.startsWith(site + path.sep)) return null;
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file,'index.html');
  return fs.existsSync(file) && fs.statSync(file).isFile() ? file : null;
}
function serve(request, response) {
  let file;
  try { file = localFile(request.url); } catch { /* Invalid URL. */ }
  if (!file) return response.writeHead(404).end('Not found');
  response.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream' });
  if (request.method === 'HEAD') return response.end();
  fs.createReadStream(file).pipe(response);
}
function numeric(text) {
  const m = text.replace(/,/g,'').replace(/\u00a0|\u202f/g,' ').match(/[-−+]?\s*\d+(?:\.\d+)?/);
  return m ? Number(m[0].replace('−','-').replace(/\s/g,'')) : NaN;
}
async function metric(page, selector, expected, tolerance = 0.01) {
  const element = page.locator(selector);
  await element.waitFor({state:'visible'});
  let value, display;
  const deadline = Date.now() + 20000;
  do {
    display = await element.innerText();
    value = numeric(display);
    if (Number.isFinite(value) && Math.abs(value-expected) <= tolerance) return display;
    await new Promise(resolve => setTimeout(resolve,200));
  } while (Date.now() < deadline);
  assert.ok(false, selector + ': expected ' + expected + ' ± ' + tolerance + ', displayed ' + JSON.stringify(display));
}
async function chart(page, selector) {
  await page.locator(selector).first().waitFor({state:'visible'});
}
async function download(page, selector) {
  const pending = page.waitForEvent('download');
  await page.locator(selector).click();
  const file = await pending;
  assert.ok(file.suggestedFilename(), 'download should have a filename');
  assert.equal(await file.failure(), null, 'download should complete');
}
async function paperCarbon(page) {
  const intensity=Number(await page.locator('#floor-case').inputValue());
  assert.ok(Number.isFinite(intensity));
  await page.locator('#floor-area').fill('10');
  const expected=new Intl.NumberFormat('en-GB',{maximumFractionDigits:2}).format(10*intensity);
  assert.ok((await page.locator('#floor-result').innerText()).includes('= '+expected+' kg CO₂e'));
  await page.locator('#floor-area').fill('0');
  assert.match(await page.locator('#floor-result').innerText(),/positive floor area/);
  await page.locator('#floor-area').fill('10');
}
const pages = [
  ['home','/'],['tools','/tools/',async page => {
    assert.equal(await page.locator('.lab-tool-actions .lab-tool-launch').count(),9);
    assert.equal(await page.locator('.lab-tool-actions a').count(),17);
    assert.equal(await page.locator('#bridge-strengthening #uhpfrc-map .lab-tool-launch[href="/assets/tools/uhpfrc-map/"]').count(),1,'Swiss applications map listed once in regenerative strengthening');
    const arc=page.locator('#floor-reuse #atlas-of-reused-concrete');
    assert.equal(await arc.count(),1,'partner atlas listed once in structural reuse');
    assert.equal(await arc.locator('.lab-tool-badge').innerText(),'External tool · Developed by the Structural Xploration Lab (SXL), EPFL, a research partner');
    assert.equal(await arc.locator('.lab-tool-launch').innerText(),'Explore the Atlas ↗');
    assert.equal(await arc.locator('.lab-tool-launch').getAttribute('href'),'https://concrete-reuse.epfl.ch/');
    assert.equal(await arc.locator('.lab-tool-visual img').count(),1);
    await arc.locator('.lab-tool-visual img').evaluate(img=>img.decode());
    assert.ok(await arc.locator('.lab-tool-visual a[href="https://creativecommons.org/licenses/by/4.0/"]').count(),'representative image licence linked');
    assert.equal(await arc.locator('.lab-tool-actions a').count(),1,'external atlas is not presented as a lab-developed applet');
    assert.equal(await page.locator('#navbar a[href="/code-and-papers/"]').count(),0,'no separate main navigation entry');
  }],['research-themes','/research-themes/'],
  ['projects','/research/',async page => {
    const funded = require('../_data/lab_research.json').projects.filter(p => p.funding);
    for (const {slug, funding} of funded) {
      const rows = page.locator('#' + slug + ' .lab-funding-amount');
      assert.ok(funding.amounts.length, slug + ' has a budget');
      assert.deepEqual(await rows.allTextContents(), funding.amounts.map(([label, value]) => label + ' ' + value));
    }
    const expected = {
      matters: ['/assets/projects/thumbnails/matters.webp', '/assets/projects/matters/bridge-deck-overlay.webp', '/assets/projects/matters/reclaimed-sleepers.webp', '/assets/papers/ferpecle-static-system-fig13.webp'],
      nexus: ['/assets/papers/bio-cementation-fig5.webp', '/assets/papers/bio-cementation-fig5.webp']
    };
    for (const [slug, [thumbnail, ...figures]] of Object.entries(expected)) {
      const card = page.locator('#' + slug);
      const image = card.locator('img');
      assert.equal(await image.getAttribute('src'), thumbnail);
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(img => img.decode());
      const href = await card.locator('.lab-project-link').getAttribute('href');
      const detail = await page.context().newPage();
      await detail.goto(new URL(href, page.url()).href);
      assert.deepEqual(await detail.locator('#funding + p .lab-funding-amount').allTextContents(),
        await card.locator('.lab-funding-amount').allTextContents(), slug + ' funding matches its card');
      for (const asset of figures) {
        const figure = detail.locator('figure img[src="' + asset + '"]').first();
        await figure.scrollIntoViewIfNeeded();
        await figure.evaluate(img => img.decode());
      }
      await detail.close();
    }
  }],['case-studies','/case-studies/',async page => {
    const cards=page.locator('[data-case-id]');
    assert.equal(await cards.count(),19);
    assert.equal(await page.locator('#featured [data-case-id]').count(),3);
    assert.equal(await page.locator('[data-case-id=ferpecle]').count(),1);
    assert.deepEqual(await page.locator('[data-case-group]').evaluateAll(groups=>groups.map(group=>group.id)),['featured','monitoring','uhpfrc','reuse','lab-activity']);
    const expectedGroups={
      monitoring:['alpine-pass','bukit-panjang','cret-de-lanneau','exeter','girarde','powder-mill','rail-pad','rockingham','singapore'],
      uhpfrc:['aiguillon','chaumeny','fruttli','galexis'],
      reuse:['cut-slab-floors','reused-truss']
    };
    for(const [group,ids] of Object.entries(expectedGroups)){
      const grouped=page.locator('#'+group+' [data-case-id]');
      assert.deepEqual((await grouped.evaluateAll(nodes=>nodes.map(node=>node.dataset.caseId))).sort(),ids.sort(),'correct research-area grouping');
      const years=await grouped.evaluateAll(nodes=>nodes.map(node=>Number(node.dataset.resultYear)));
      assert.deepEqual(years,[...years].sort((a,b)=>b-a),'past studies ordered newest first within each area');
    }
    assert.equal(await page.locator('#lab-activity [data-case-id=uhpfrc-curing]').count(),1);
    const activities=page.locator('#lab-activity [data-case-activity]');
    assert.equal(await activities.count(),2);
    assert.equal(await page.locator('[data-case-id=aiguillon]').count(),1,'lab test cross-reference is not a duplicate case');
    for(const activity of await activities.all()){
      const img=activity.locator('img');
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(node=>node.decode());
      const href=await activity.locator('a').first().getAttribute('href');
      const url=new URL(href,page.url());
      const response=await page.request.get(url.href);
      assert.ok(response.ok(),'lab activity target exists: '+href);
      assert.ok((await response.text()).includes('id="'+url.hash.slice(1)+'"'),'lab activity links directly to the relevant test section');
    }
    assert.equal(await page.locator('.lab-case-placeholder').count(),0,'every case has a source-credited or laboratory-supplied visual');
    for(let i=0;i<19;i++){
      const card=cards.nth(i);
      assert.equal(await card.locator('.lab-case-result').innerText(),caseDetails[await card.getAttribute('data-case-id')].headline,'card displays the current published case highlight');
      const img=card.locator('img');
      const suppliedGroupPhoto=['ferpecle','exeter','singapore','rockingham','powder-mill','chaumeny'].includes(await card.getAttribute('data-case-id'));
      assert.equal(await card.locator('.lab-image-credit').count(),suppliedGroupPhoto?0:1,'credit visible on external or published photos only');
      if(!suppliedGroupPhoto)assert.ok((await card.locator('.lab-image-credit').innerText()).length>20);
      assert.equal(await img.count(),1,'every case has a visible visual');
      await img.scrollIntoViewIfNeeded();
      const imagePath=await img.getAttribute('src');
      assert.ok(!imagePath.includes('/illustrations/'),'case cards use original source images, not generated schematics');
      assert.ok(!imagePath.startsWith('https://'),'do not hotlink an unverified third-party photograph');
      await img.evaluate(node=>node.decode());
      assert.ok(await img.evaluate(node=>node.naturalWidth>0),'local case image loads');
      assert.equal(await img.evaluate(node=>getComputedStyle(node).objectFit),'contain','case image is not cropped');
      assert.equal(await card.locator('.lab-case-meta span').count(),(await card.getAttribute('data-case-id'))==='regenerative-strengthening-of-bridge-network'?2:3);
      const expected=(await card.getAttribute('data-case-methods')).split(' ').filter(Boolean).sort();
      const actual=await card.locator('.lab-case-methods a').evaluateAll(links=>links.map(a=>new URL(a.href).searchParams.get('method')).sort());
      assert.deepEqual(actual,expected,'display every filterable method');
      assert.ok(actual.length>0);
      const href=await card.locator('a').first().getAttribute('href');
      const response=await page.request.get(new URL(href,page.url()).href);
      assert.ok(response.ok(),'case page loads: '+href);
      const body=await response.text();
      assert.ok(body.includes('src="'+imagePath+'"'),'case detail displays its original credited or supplied lead image: '+href);
      assert.match(body,/Headline result/); assert.match(body,/Limitations/); assert.match(body,/Numa Bertola/);
      assert.match(body,/og:image/); assert.match(body,/application\/ld\+json/);
      if((await card.getAttribute('data-case-id'))=== 'regenerative-strengthening-of-bridge-network'){
        assert.equal(new URL(href,page.url()).pathname,'/case-studies/regenerative-strengthening-of-bridge-network/');
        for(const name of ['swiss-bridge-network-fig2.webp','swiss-overpasses.webp','swiss-bridge-network-fig5.webp','swiss-bridge-network-fig6.png','swiss-bridge-network-fig8.webp']){
          assert.ok(body.includes(name),'network case includes the complete published figure '+name);
        }
        assert.ok(body.includes('https://creativecommons.org/licenses/by-nc-nd/4.0/'),'network figures carry correct licence');
        const prior=await page.request.get(new URL('/case-studies/swiss-overpasses/',page.url()).href);
        assert.ok(prior.ok()&&(await prior.text()).includes('/case-studies/regenerative-strengthening-of-bridge-network/'),'old case URL redirects to canonical route');
      }
    }
    await page.locator('#case-topic').selectOption('lab-activity');
    assert.equal(await cards.filter({visible:true}).count(),1);
    assert.equal(await activities.filter({visible:true}).count(),2);
    assert.ok(await page.locator('#other').isHidden(),'hide the empty earlier-case collection');
    assert.match(await page.locator('[data-case-count]').innerText(),/1 case study · 2 lab test links/);
    await page.locator('#case-topic').selectOption('uhpfrc');
    assert.ok(await page.locator('[data-case-id=ferpecle]').isVisible());
    assert.ok(await page.locator('[data-case-id=chaumeny]').isVisible());
    assert.ok(await page.locator('[data-case-id=uhpfrc-curing]').isVisible());
    await page.locator('#case-topic').selectOption('uhpfrc-strengthening');
    assert.ok(await page.locator('[data-case-id=ferpecle]').isVisible());
    await page.locator('#case-topic').selectOption('');
    await page.locator('#case-method').selectOption('life-cycle-assessment');
    assert.ok(await page.locator('[data-case-id=ferpecle]').isVisible());
    assert.ok(await page.locator('[data-case-id=reused-truss]').isVisible());
    await page.locator('#case-method').selectOption('');
    await page.locator('#case-location').selectOption('singapore');
    assert.equal(await cards.filter({visible:true}).count(),3);
    await page.locator('[data-case-reset]').click();
    assert.equal(await cards.filter({visible:true}).count(),19);
    await page.locator('#case-search').fill('no matching case xyz');
    assert.ok(await page.locator('[data-case-empty]').isVisible());
    await page.locator('[data-case-reset]').click();
    assert.equal(await cards.filter({visible:true}).count(),19);
    await page.setViewportSize({width:1280,height:900});
    assert.ok(await page.locator('#navbar').evaluate(nav=>{
      const brand=nav.querySelector('.navbar-brand'); const menu=nav.querySelector('.navbar-menu-list');
      const a=brand.getBoundingClientRect(),b=menu.getBoundingClientRect();return Math.abs((a.top+a.bottom-b.top-b.bottom)/2)<18;
    }),'brand and menu must occupy the same row at 1280 px');
    assert.ok((await page.locator('meta[property="og:image"]').getAttribute('content')).startsWith('https://'));
    assert.ok(await page.locator('script[type="application/ld+json"]').first().evaluate(node=>Boolean(JSON.parse(node.textContent)['@context'])));
  }],
  ['publications','/publications/',async page => {
    assert.equal(await page.locator('[data-member-orcid]').count(),2);
    await page.locator('#paper-search').fill('Kupfer');
    await metric(page,'#result-count',5,0);
    await page.locator('#paper-search').fill('');
    await metric(page,'#result-count',30,0);
    const thumbnails=page.locator('#journal-list img.lab-publication-thumbnail');
    assert.equal(await thumbnails.count(),27,'one original source figure for each publication with an available figure');
    for (const img of await thumbnails.all()) {
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(image=>image.decode());
      assert.ok(await img.evaluate(image=>image.naturalWidth>0),'publication thumbnail loads');
    }
    const restoredPaper=await page.request.get(new URL('/papers/data-informed-examination/',page.url()).href);
    assert.ok(restoredPaper.ok());
    const restoredHTML=await restoredPaper.text();
    assert.match(restoredHTML,/<img[^>]+src="[^"]*data-informed-examination-fig1\.webp"/);
    assert.match(restoredHTML,/<img[^>]+src="[^"]*data-informed-examination-fig13\.webp"/);
  }],['people','/people/',async page => {
    const portraits=page.locator('.lab-member-photo');
    assert.equal(await portraits.count(),6);
    assert.equal(await page.locator('.lab-portrait-card').count(),13);
    for(let i=0;i<await portraits.count();i++){
      const portrait=portraits.nth(i);
      await portrait.waitFor({state:'visible'});
      await portrait.evaluate(img=>img.decode());
      assert.ok(await portrait.evaluate(img=>img.naturalWidth>0 && getComputedStyle(img).objectFit==='contain'),'portraits load without cover cropping');
    }
    assert.equal(await page.locator('.lab-member-bios .lab-member-card').count(),13);
    const newMembers = [
      ['Seyedali GHAEMMAGHAMI HEZAVEH','Student Assistant','Current Members'],
      ['Andrea Kiss','MSc Student (2025)','Past Members',"Advantages of graphene in steel fibre reinforced concrete for industrial flooring"],
      ['Youssef Elkerdany','MSc Student (2025)','Past Members',"Finite element modeling and structural assessment of a concrete bridge before and after widening"],
      ['André Magalhaes','MSc Student (2026)','Past Members',"Design of a UHPFRC footbridge in Mersch"],
      ['Chioma Omenyi','MSc Student (2026)','Past Members',"Design of reused-concrete elements for a building in Luxembourg"]
    ];
    for(const [name,role,group,thesis] of newMembers){
      const entry=page.locator('.lab-member-card').filter({has:page.getByRole('heading',{name,exact:true})});
      assert.equal(await entry.count(),1);
      assert.equal(await entry.locator('.lab-member-role').innerText(),role);
      assert.equal(await entry.locator('p').count(),thesis?2:1,'only role and provided thesis; no empty description');
      if(thesis)assert.equal(await entry.locator('.lab-member-thesis').innerText(),'MSc thesis: '+thesis);
      assert.equal(await entry.locator('a').count(),0,'no empty profile URL');
      assert.equal(await page.locator('.lab-member-bio-group').filter({has:page.getByRole('heading',{name:group,exact:true,level:3})}).locator('.lab-member-card').filter({has:page.getByRole('heading',{name,exact:true})}).count(),1);
    }
    const researchers={
      'francesco-fabbricatore':['ferpecle'],
      'marco-rampini':['brice'],
      'raphael-saraiva':['bridgen'],
      'joey-hucher':['matters'],
      'elias-silva':['matters'],
      'jacques-aoustin':['nexus'],
      'perla-el-boueiz':['brice'],
      'numa-bertola':['ferpecle','brice','bridgen','matters','flore','rescue','nexus','cyber-civil-infrastructure']
    };
    for(const [person,projects] of Object.entries(researchers)){
      for(const slug of projects){
        assert.equal(await page.locator('#profile-'+person+' .lab-member-projects a[href="/projects/'+slug+'/"]').count(),1,'member profile links to '+slug);
        const project=await page.request.get(new URL('/projects/'+slug+'/',page.url()).href);
        assert.ok(project.ok());
        assert.ok((await project.text()).includes('href="/people/#profile-'+person+'"'),'project links back to '+person);
      }
    }
  }],['recruitment','/recruitment/',async page => {
    assert.equal(await page.locator('#navbar a[href="/recruitment/"]').count(),1,'recruitment main navigation entry');
    assert.equal(await page.locator('.lab-recruitment-card').count(),3);
    const vacancy=page.locator('#rescue-phd');
    assert.equal(await vacancy.count(),1,'RESCUE PhD vacancy listed');
    assert.ok((await vacancy.innerText()).includes('3 fully funded PhD positions'));
    assert.equal(await vacancy.locator('li').count(),3,'three doctoral topics');
    assert.equal(await vacancy.locator('a[href*="nPostingTargetID=165722"]').count(),1,'supplied recruitment advert');
    assert.equal(await vacancy.locator('a[href="/projects/rescue/"]').count(),1,'linked to the RESCUE project');
    assert.equal(await page.locator('a[href="https://www.uni.lu/en/about/work/"]').count(),1,'official university vacancies linked');
    assert.equal(await page.locator('.lab-recruitment-actions a[href="/reach-out/"]').count(),1,'direct contact link');
  }],['contact','/reach-out/'],
  ['case-singapore','/case-studies/singapore/'],['case-ferpecle','/case-studies/ferpecle/'],
  ['network-wrapper','/tools/uhpfrc-assessment/'],
  ['paper-overview','/papers/static-dynamic-testing/'],
  ['open-access-papers','/papers/swiss-bridge-network/',async page => {
    const frame=page.locator('#paper-pdf iframe');
    assert.equal(await frame.count(),1,'PDF viewer is embedded for the network study');
    for(const [slug,pdf] of Object.entries(openAccessPDFs)){
      const response=await page.request.get(new URL('/papers/'+slug+'/',page.url()).href);
      assert.ok(response.ok());const html=await response.text();
      assert.ok(html.includes('id="paper-pdf"'),'licensed paper has PDF viewer: '+slug);
      assert.ok(html.includes(pdf.license_url),'license credited: '+slug);
      const local='/assets/papers/open-access/'+slug+'.pdf';
      if(html.includes('src="'+local+'"')){
        const f=await page.request.get(new URL(local,page.url()).href);
        assert.ok(f.ok());assert.ok((await f.body()).subarray(0,1024).includes(Buffer.from('%PDF-')),'valid PDF: '+slug);
      }else assert.ok(pdf.sources.some(url=>html.includes(url.replace(/&/g,'&amp;'))),'public fallback supplied: '+slug);
    }
  }],
  ['paper-findings','/papers/static-dynamic-testing/applet/'],
  ['paper-resources','/papers/static-dynamic-testing/code-and-papers/'],
  ['paper-interactive','/papers/flore-prototype/applet/',paperCarbon],
  ['paper-cut-slabs-interactive','/papers/cut-slab-floors/applet/',paperCarbon],
  ['paper-interactive-resources','/papers/flore-prototype/code-and-papers/']
];
const apps = [
  ['sensor-placement','/assets/tools/sensor-placement/',async page => {
    const beamFigure=page.locator('#beam-configuration img');
    await beamFigure.scrollIntoViewIfNeeded();await beamFigure.evaluate(img=>img.decode());
    assert.ok(await beamFigure.evaluate(img=>img.naturalWidth===1055));
    assert.deepEqual(await page.locator('#verified-case-select option').evaluateAll(options=>options.map(o=>o.value)),['zag','girarde','cret','singapore-2019-combined','rockingham','exeter-2019-or','excavation-s4s10','ferpecle']);
    for(const [id,count,entropy] of [['singapore-2019-combined',14,7.023107],['exeter-2019-or',96,7.099885],['excavation-s4s10',119,3.157533]]){
      await page.locator('#verified-case-select').selectOption(id);
      await metric(page,'#verified-count',count,0);
      await metric(page,'#verified-recomputed',entropy,0.001);
      await chart(page,'#verified-joint svg');
    }
    await page.locator('#verified-case-select').selectOption('zag');
    await metric(page,'#metric-models',961,0);
    await metric(page,'#metric-entropy',5.132224,0.006);
    await chart(page,'#entropy-chart svg'); await chart(page,'#joint-chart svg');
    await page.locator('#entropy-limit').selectOption('10');
    assert.match(await page.locator('#entropy-chart-note').innerText(),/Showing 9 of 9/);
    await page.locator('#entropy-limit').selectOption('all');
    await page.locator('#beam-scenario').selectOption('no');
    await metric(page,'#metric-entropy',6.766518,0.006);
    await download(page,'#download-example');
    await page.locator('#beam-scenario').selectOption('normal');
    await metric(page,'#metric-entropy',5.132224,0.006);
    // Simulate a browser which constructs a Worker, but cannot start its script.
    // The default beam must still load using the same engine in the main page.
    await page.addInitScript(()=>{
      window.Worker=class {
        constructor(){this.terminated=false;}
        postMessage(){setTimeout(()=>{if(!this.terminated&&this.onerror)this.onerror({message:'Simulated worker startup failure',preventDefault(){}});},0);}
        terminate(){this.terminated=true;}
      };
    });
    await page.reload();
    await metric(page,'#metric-entropy',5.132224,0.006);
    assert.equal(await page.locator('#results').getAttribute('data-execution-mode'),'main-thread','worker startup failure falls back to same engine');
    await chart(page,'#entropy-chart svg');
    return '#results';
  }],
  ['edmf','/assets/tools/edmf/',async page => {
    await metric(page,'#ims',625,0); await metric(page,'#cms',44,0);
    await chart(page,'#parallel-plot svg'); await chart(page,'#own-response-overview svg');
    assert.ok(await page.locator('#reject-bars svg').evaluate(svg=>{const box=svg.getBoundingClientRect();return [...svg.querySelectorAll('text[transform^="rotate(42"]')].every(t=>{const r=t.getBoundingClientRect();return r.right<=box.right+1&&r.bottom<=box.bottom+1;});}),'falsification bar labels fit inside the SVG');
    await page.locator('#own-parallel-scope').selectOption('parameters');
    await chart(page,'#parallel-plot svg');
    await metric(page,'#cms',44,0);
    await page.locator('#own-parallel-scope').selectOption('all');
    await page.locator('#benchmark-select').selectOption('ferpecle');
    await metric(page,'#bench-n',97,0); await metric(page,'#bench-cms',17,0);
    for(const [id,n,cms,fit,excluded] of [['rockingham',300,82,5,'SR16'],['cret',806,34,9,'S_1_2']]){
      await page.locator('#benchmark-select').selectOption(id);
      await metric(page,'#bench-n',n,0);await metric(page,'#bench-cms',cms,0);await metric(page,'#bench-fit',fit,0);
      const img=page.locator('#bench-parallel-image');await img.scrollIntoViewIfNeeded();await img.evaluate(node=>node.decode());
      assert.match(await img.getAttribute('src'),/fit-2$/);
      assert.match(await page.locator('#bench-parallel-note').innerText(),new RegExp(fit+' fitted channels'));
      assert.ok(!(await page.locator('#bench-response-overview').innerText()).includes(excluded),'held-out sensor not displayed');
    }
    await download(page,'#download-example');
    await page.locator('#files').setInputFiles({name:'invalid.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from('not a workbook')});
    await page.locator('#load').click();
    await page.getByText(/Load failed:/).waitFor({state:'visible'});
    assert.ok(await page.locator('#run').isDisabled());
    assert.ok(await page.locator('#results').isHidden());
    await page.locator('#example').click();
    await metric(page,'#cms',44,0);
    return '#results';
  }],
  ['sensor-preview','/assets/tools/sensor-placement-preview.html',async page => {
    await chart(page,'#gain-curve svg');
    assert.equal(await page.locator('#installed').innerText(),'2 / 3','stop at full discrimination rather than installing a redundant third sensor');
    await page.getByText('Check sensitivity to uncertainty',{exact:true}).click();
    await page.locator('#check-widths').click();
    await page.locator('#widths-results').waitFor({state:'visible'});
    assert.equal(await page.locator('#widths-rows tr').count(),3);
    return '#results';
  }],
  ['monitoring-voi','/assets/tools/monitoring-value-of-information.html',async page => {
    await metric(page,'#base',75000,0.01); await metric(page,'#net',23250,0.01);
    await chart(page,'#cost-chart');
    await page.locator('#compare').check();
    await page.locator('#plan-rows tr').first().waitFor({state:'visible'});
    assert.ok(await page.locator('#plan-rows tr').count() >= 2);
    await download(page,'#layout-export');
    return '#result-panel';
  }],
  ['reuse-carbon','/assets/tools/reuse-floor-carbon.html',async page => {
    await metric(page,'#reuse-total',4.31246,0.011); await metric(page,'#reference-total',66.3521,0.011);
    await metric(page,'#saving',62.03964,0.011);
    await page.locator('#area').fill('200');
    await metric(page,'#reuse-total',2.15623,0.011);
    await page.locator('#area').fill('100');
    await metric(page,'#reuse-total',4.31246,0.011);
    await download(page,'#export');
    return '#results';
  }],
  ['uhpfrc-mix','/assets/tools/uhpfrc-mix/',async page => {
    const quantities=page.locator('#inventory-rows [data-field=quantity]');
    const checkMix=async (amounts,total)=>{
      assert.deepEqual(await quantities.evaluateAll(inputs=>inputs.map(input=>input.valueAsNumber)),amounts);
      await metric(page,'#mix-mass',2600);
      assert.equal(await page.locator('#mass-status').innerText(),'Target met');
      await metric(page,'#current-total',total,0.001);
    };
    const ub=[700,1300,100,300,150,50],ua=[700,1400,100,200,150,50];
    await checkMix(ub,1514.65);
    await metric(page,'#reference-total',1514.65,0.001);
    const carbonPanels=page.locator('.carbon-charts figure');
    assert.equal(await carbonPanels.count(),2);
    const panelRects=await carbonPanels.evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()));
    if(page.viewportSize().width>760){
      assert.equal(panelRects[0].top,panelRects[1].top);
      assert.ok(panelRects[0].right<panelRects[1].left);
    }
    assert.equal(await page.locator('#current-net').innerText(),'1,515');
    assert.equal(await page.locator('#mass-current-net').innerText(),'0.58');
    assert.match(await page.locator('#mass-current-stack span').first().getAttribute('title'),/kg CO₂e\/kg$/);
    await quantities.nth(1).fill('1280');
    await metric(page,'#mix-mass',2580);
    assert.equal(await page.locator('#mass-current-net').innerText(),'0.59');
    assert.equal(await page.locator('#mass-reference-net').innerText(),'0.58');
    assert.match(await page.locator('#mass-status').innerText(),/20 kg\/m³ below/);
    await page.locator('#add-material').click();
    await quantities.last().fill('25');
    await metric(page,'#mix-mass',2605);
    assert.match(await page.locator('#mass-status').innerText(),/5 kg\/m³ above/);
    await page.locator('#inventory-rows [data-remove]').last().click();
    await metric(page,'#mix-mass',2580);
    await quantities.first().fill('');
    assert.equal(await page.locator('#mix-mass').innerText(),'—');
    await page.locator('#reset').click();
    await checkMix(ub,1514.65);
    await page.locator('[data-load-mix="UA"]').click();
    await checkMix(ua,1220.18);
    await page.locator('#reference-choice').selectOption('UA');
    await metric(page,'#reference-total',1220.18,0.001);
    assert.equal(await page.locator('#reference-net').innerText(),'1,220');
    assert.equal(await page.locator('#mass-reference-net').innerText(),'0.47');
    assert.equal(await page.locator('#mass-current-net').innerText(),'0.47');
    await metric(page,'#difference-percent',0,0.01);
    for(let i=0;i<await quantities.count();i++) await quantities.nth(i).fill('0');
    await metric(page,'#mix-mass',0);
    assert.ok(await page.locator('#stacked-comparison').isHidden());
    await page.locator('#mass-warning').waitFor({state:'visible'});
    assert.equal(await page.locator('#current-total').innerText(),'—');
    assert.equal(await page.locator('#difference-percent').innerText(),'—');
    await page.locator('#reset').click();
    await checkMix(ua,1220.18);
    return '#comparison-title';
  }],
  ['uhpfrc-map','/assets/tools/uhpfrc-map/',async page => {
    const atlasSource=fs.readFileSync(path.join(__dirname,'../assets/tools/uhpfrc-map/data.js'),'utf8');
    const projectData=atlasSource.match(/^const PROJECTS\s*=\s*(\[.*\]);\s*$/m);
    assert.ok(projectData,'published atlas inventory is readable as JSON');
    const atlasRows=JSON.parse(projectData[1]);
    const expectedCount=atlasRows.length, expectedDated=atlasRows.filter(p=>Number.isFinite(p.year)).length,
      expected2024=atlasRows.filter(p=>p.year===2024).length;
    await metric(page,'#total-count',expectedCount);
    const excelControls='#export-projects, #export-excel, #export-filtered, #compare-export, #bench-export, a[href*=".xlsx"]';
    assert.equal(await page.locator(excelControls).count(),0,'No public Atlas workbook downloads');
    assert.equal(await page.evaluate(()=>typeof atlasWorkbookSheets),'undefined');
    for(const file of ['assets/tools/uhpfrc-map/atlas-excel.js','bin/atlas-excel.js','test-results/swiss-uhpfrc-atlas.xlsx']){
      assert.ok(!fs.existsSync(path.join(site,file)),file+' must stay outside the published site');
    }
    const atlasTabOrder=['map','grid','list','recent','statistics','lca','compare','benchmark','uhpfrc','methodology','documentation'];
    const checkAtlasOrder=async()=>{
      const tabs=await page.locator('.tabs [role=tab]').evaluateAll(nodes=>nodes.map(node=>{
        const {top,left}=node.getBoundingClientRect();
        return {name:node.dataset.view,top,left};
      }));
      assert.deepEqual(tabs.map(t=>t.name),atlasTabOrder,'Atlas navigation order');
      assert.deepEqual(tabs.sort((a,b)=>a.top-b.top||a.left-b.left).map(t=>t.name),atlasTabOrder,'Visible Atlas tab order');
    };
    await checkAtlasOrder();
    assert.equal(await page.locator('#mapped-count').count(),0);
    const strengthCount=Number((await page.locator('#strengthening-count').innerText()).replace(/[^0-9]/g,''));
    const countFor=async id=>{
      await page.locator('#intervention').selectOption(id);
      return Number((await page.locator('#total-count').innerText()).replace(/[^0-9]/g,''));
    };
    const onlyStrength=await countFor('strengthening');
    await metric(page,'#strengthening-count',onlyStrength);
    const combined=await countFor('both');
    await metric(page,'#strengthening-count',combined);
    await page.locator('#reset').click();
    await metric(page,'#strengthening-count',onlyStrength+combined);
    assert.equal(strengthCount,onlyStrength+combined);
    assert.match(await page.locator('#strengthening-share').innerText(),new RegExp('^'+Math.round(strengthCount/expectedCount*100)+'%'));
    const atlasIds=await page.evaluate(()=>records.map(p=>[p.id,p.atlasId]));
    const numberFor=new Map(atlasIds);
    const keyFor=new Map(atlasIds.map(([key,id])=>[id,key]));
    assert.equal(keyFor.size,expectedCount,'Each application has its own Atlas ID');
    assert.ok(atlasRows.every(p=>Number.isSafeInteger(numberFor.get(p.id))&&numberFor.get(p.id)>0));
    const recentPanel=page.locator('#view-recent');
    await page.getByRole('tab',{name:'Recent additions',exact:true}).click();
    assert.match(page.url(),/view=recent/);
    await page.reload();
    await recentPanel.waitFor({state:'visible'});
    const recentRows=recentPanel.locator('tbody tr');
    assert.equal(await recentRows.count(),25);
    const newerIds=atlasIds.filter(([,id])=>id>517).sort((a,b)=>b[1]-a[1]).map(([id])=>id);
    const expectedPrefix=[...newerIds,'CH-VILLA-PETIT-PONT','CH-VILLA-SAVIESE','CH-PLAN-OUATES','CH-LI-FREGNOLEY']
      .filter(id=>numberFor.has(id)).slice(0,25);
    assert.deepEqual((await recentRows.evaluateAll(rows=>rows.map(row=>row.dataset.project))).slice(0,expectedPrefix.length),expectedPrefix);
    const belvedere=recentRows.filter({hasText:'Belvédère des Sciers'});
    if(await belvedere.count()){
      assert.equal(await belvedere.locator('time').getAttribute('datetime'),'2026-12-15');
      assert.ok(await belvedere.locator('.recent-sources a[href*="rapport_administratif_2022.pdf"]').count());
    }
    await recentRows.first().getByRole('rowheader').getByRole('link').click();
    await page.locator('#profile').waitFor({state:'visible'});
    await page.goBack();
    await recentPanel.waitFor({state:'visible'});
    await page.getByRole('tab',{name:'Map',exact:true}).click();
    const baseMap = await page.locator('#map-base').inputValue();
    const activeMap = baseMap === 'osm' ? '#osm-map' : '#map';
    const highlights = page.locator('#preview .featured');
    const highlightIds = ['CH-068','CH-222','CH-411','CH-273','CH-HIRSCH','CH-375','CH-GLUR','CH-221'];
    assert.deepEqual(await highlights.evaluateAll(rows=>rows.map(a=>new URL(a.href).searchParams.get('project'))),highlightIds);
    assert.equal(await highlights.locator('img').evaluateAll(imgs=>new Set(imgs.map(img=>img.src)).size),8);
    if(await page.evaluate(()=>!!window.L))assert.equal(baseMap,'osm','Leaflet must open on the greyscale basemap');
    const verifySidebar = async () => {
      const layout = await page.locator('.map-layout').evaluate(root=>{
        const map=root.querySelector('.map-main').getBoundingClientRect();
        const panel=root.querySelector('#preview').getBoundingClientRect();
        const list=root.querySelector('.preview-projects');
        const rows=[...list.querySelectorAll('.featured')];
        return {heightDelta:Math.abs(panel.height-map.height),gap:panel.left-map.right,
          overflow:list.scrollHeight-list.clientHeight,
          lastGap:list.getBoundingClientRect().bottom-rows.at(-1).getBoundingClientRect().bottom};
      });
      assert.ok(layout.heightDelta<2 && layout.gap>=0 && layout.overflow<=1 && layout.lastGap<12,JSON.stringify(layout));
    };
    await verifySidebar();
    await page.setViewportSize({width:1024,height:820});
    await verifySidebar();
    await page.setViewportSize({width:390,height:844});
    assert.ok(await page.locator('.preview-projects').evaluate(list=>list.scrollWidth<=list.clientWidth+1));
    await page.setViewportSize({width:1440,height:900});

    const checkProjectDots = async selector => {
      const dots = page.locator(selector+' .marker[data-project]');
      await dots.first().waitFor({state:'visible'});
      assert.equal(await dots.count(),expectedCount);
      assert.equal(await dots.evaluateAll(nodes => new Set(nodes.map(n => n.dataset.project)).size),expectedCount);
      assert.equal(await page.locator(selector+' .cluster').count(),0);
      // Different applications can have exactly the same recorded coordinates.
      const pair = page.locator(selector+' .marker:is([data-project="CH-058"],[data-project="CH-187"])');
      const centres = await pair.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().x));
      assert.equal(centres.length,2);
      assert.ok(Math.abs(centres[0]-centres[1])>5);
      await page.locator(selector+' .marker[data-project="CH-058"]').press('Enter');
      await page.locator('#preview .nearby-list a').first().waitFor({state:'visible'});
      assert.equal(await page.locator('#preview .eyebrow').first().textContent(),'Atlas ID '+numberFor.get('CH-058'));
      assert.ok(await page.locator('#preview .nearby-list a[href*="CH-187"]').count());
      // Panning must leave the preview open. A background click restores the list in place.
      const surface=page.locator(selector);
      await surface.scrollIntoViewIfNeeded();
      const bounds=await surface.boundingBox();
      await page.mouse.move(bounds.x+120,bounds.y+28);
      await page.mouse.down();
      await page.mouse.move(bounds.x+145,bounds.y+28,{steps:5});
      await page.mouse.up();
      assert.equal(await page.locator(selector+' .marker.selected').count(),1);
      await surface.click({position:{x:120,y:28}});
      await page.locator('#preview .featured').first().waitFor({state:'visible'});
      assert.equal(await page.locator(selector+' .marker.selected').count(),0);
      assert.deepEqual(await highlights.evaluateAll(rows=>rows.map(a=>new URL(a.href).searchParams.get('project'))),highlightIds);
      assert.equal(await dots.count(),expectedCount);
    };
    await checkProjectDots(activeMap);
    if (baseMap === 'osm') {
      const mapFilter = selector => page.locator('#osm-map ' + selector).evaluate(el => getComputedStyle(el).filter);
      assert.equal(await mapFilter('.leaflet-tile-pane'), 'grayscale(1)');
      assert.equal(await mapFilter('.leaflet-marker-pane'), 'none');
      assert.equal(await page.locator('#osm-map .osm-point').count(),expectedCount);
      assert.ok(await page.locator('#osm-map .osm-point').evaluateAll(dots=>new Set(dots.map(dot=>getComputedStyle(dot).backgroundColor)).size>1));
    }
    await page.locator('#map-base').selectOption('outline');
    await page.locator('#timeline-play').click();
    await page.locator('#timeline-play').click();
    const timeline = page.locator('#timeline-range');
    await timeline.press('Home');
    const initialMarkers = await page.locator('#markers .marker').count();
    assert.ok(initialMarkers>0 && initialMarkers<expectedCount);
    await timeline.press('End');
    const datedMarkers = await page.locator('#markers .marker').count();
    assert.ok(datedMarkers>initialMarkers && datedMarkers<=expectedCount);
    await page.locator('#timeline-clear').click();
    assert.equal(await page.locator('#markers .marker').count(),expectedCount);
    const borders=page.locator('#map #neighbour-borders path');
    assert.equal(await borders.count(),5);
    assert.ok(await borders.evaluateAll(paths=>paths.every(p=>{
      const style=getComputedStyle(p);
      return p.getTotalLength()>0 && style.pointerEvents==='none' && style.vectorEffect==='non-scaling-stroke'
        && style.fill==='none' && style.stroke!=='none' && +style.strokeOpacity>0 && +style.strokeOpacity<0.7;
    })));
    await checkProjectDots('#map');
    await page.locator('#reset').click();
    if(baseMap==='osm') await page.locator('#map-base').selectOption('osm');
    const photographed = Number(await page.locator('#photo-count').innerText());
    assert.ok(photographed >= 32 && photographed <= expectedCount, 'verified photograph coverage retained');
    const volume=await page.locator('#total-volume').innerText();
    assert.equal(await page.locator('#total-volume').evaluate(el=>el.parentElement.querySelector('span').textContent),'UHPFRC volume');
    // The inventory is maintained independently of this browser test. Compute the expected
    // total directly from the checked-in published dataset, rather than hard-coding a stale sum.
    // Each LinkedIn citation must identify an individual post, even in the static source list.
    for(const file of ['data.js','atlas-details.js','atlas-research.js','photo-enrichment.js','supplied-field-photos.js','code-and-papers.html']){
      const content=fs.readFileSync(path.join(__dirname,'../assets/tools/uhpfrc-map',file),'utf8');
      assert.doesNotMatch(content,/linkedin\.com\/(?:company|in|school|showcase)\//i,file+' must link to the cited post');
    }
    assert.ok(!atlasRows.some(p=>p.id==='CH-LI-LUZERN-BAHNHOF'),'Exclude the Lucerne tree pits from the Atlas');
    const structureTypes={building:'Buildings',road:'Road bridges',rail:'Railway bridges',footbridge:'Footbridges',infrastructure:'Infrastructure',other:'Others'};
    const typeLabels=Object.values(structureTypes);
    assert.deepEqual((await page.locator('#structure option').allTextContents()).slice(1),typeLabels);
    assert.deepEqual((await page.locator('#submission-structure option').allTextContents()).slice(1),typeLabels);
    assert.ok(atlasRows.every(p=>Object.hasOwn(structureTypes,p.type)));
    assert.ok(atlasRows.every(p=>p.place?.trim()),'Every record has a documented locality');
    const applicationTerms=["Prefabricated elements","Deck waterproofing","Surface protection / repair","Widening","Structural strengthening","Wearing surface","Joint connection","New construction / new element","Function not documented","Curb waterproofing","Waterproofing","Composite structure","New curbs","Curb protection / repair"];
    const usedApplications=await page.evaluate(()=>records.map(p=>p.details.application));
    assert.ok(usedApplications.every(values=>values.length && values.every(value=>applicationTerms.includes(value))),'Every record uses the controlled function vocabulary');
    for(const id of ['CH-015','CH-081','CH-214','CH-351'])assert.ok(!atlasRows.some(p=>p.id===id),'Duplicate inventory ID consolidated: '+id);
    assert.equal(atlasRows.find(p=>p.id==='CH-070').volume,69);
    for(const [id,m3] of [['CH-071',100],['CH-091',3.5],['CH-180',8],['CH-215',3.9],['CH-237',2.5],['CH-290',42],['CH-331',950],['CH-368',65]]){
      assert.equal(atlasRows.find(p=>p.id===id).volume,m3,id);
    }
    assert.equal(atlasRows.find(p=>p.id==='CH-368').intervention,'both');
    assert.equal(atlasRows.find(p=>p.id==='CH-170').intervention,'both');
    assert.deepEqual(await page.evaluate(()=>ATLAS_DETAILS['CH-170'].application),
      ['Structural strengthening','Surface protection / repair'],'Gsteigstrasse pier protection is separate from deck waterproofing');
    assert.equal(atlasRows.find(p=>p.id==='CH-116').intervention,'protection');
    assert.equal(atlasRows.find(p=>p.id==='CH-394').volume,165);
    assert.equal(atlasRows.find(p=>p.id==='CH-402').volume,null);
    assert.equal(atlasRows.find(p=>p.id==='CH-403').volume,null);
    const examples={building:['CH-259','CH-WEB-MUERREN-BLM'],road:['CH-343'],rail:['CH-432','CH-440'],footbridge:['CH-154','CH-428'],
      infrastructure:['CH-LI-UERIKON','CH-168','CH-400','CH-MAST-SO','CH-207','CH-099'],other:['CH-327']};
    for(const [type,ids] of Object.entries(examples)){
      for(const id of ids)assert.equal(atlasRows.find(p=>p.id===id)?.type,type,id);
    }
    const recordedVolume=atlasRows.reduce((total,record)=>total+(Number.isFinite(record.volume)?record.volume:0),0);
    assert.ok(Math.abs(Number.parseFloat(volume.replace(/[^0-9.]/g,''))-recordedVolume)<0.11,'rendered volume equals sum of recorded inventory volumes');
    const comparisons=page.locator('.metrics .atlas-share:visible');
    assert.equal(await comparisons.count(),0);
    await page.locator('#search').fill('kälin');
    assert.equal(await comparisons.count(),4);
    const selection=await page.evaluate(()=>filtered().map(p=>p.id));
    assert.ok(selection.length>0&&selection.length<expectedCount);
    const selectedVolume=atlasRows.reduce((sum,p)=>sum+(selection.includes(p.id)&&Number.isFinite(p.volume)?p.volume:0),0);
    for(const [id,total] of [['total-count',expectedCount],['total-volume',recordedVolume],['strengthening-count',strengthCount],['photo-count',photographed]]){
      const selected=id==='total-volume'?selectedVolume:Number(await page.locator('#'+id).innerText());
      const comparison=await page.locator('#'+id+'-atlas').innerText();
      const [share,denominator]=comparison.split('% of ');
      assert.ok(Math.abs(Number(share)-100*selected/total)<0.051,comparison);
      assert.ok(Math.abs(parseFloat(denominator.replace(/[^0-9.]/g,''))-total)<0.051,comparison);
    }
    await page.locator('#search').fill('zzznomatchingatlasproject');
    assert.equal(await page.locator('#total-volume').innerText(),'—');
    assert.match(await page.locator('#total-volume-atlas').innerText(),/^Atlas total /);
    assert.match(await page.locator('#total-count-atlas').innerText(),/^0% of /);
    await page.locator('#reset').click();
    assert.equal(await comparisons.count(),0);
    await page.locator('[data-view=list]').click();
    assert.equal(await page.locator('#sort-list option, #sort-grid option').filter({hasText:/Inventory year/}).count(),0);
    await page.locator('#sort-list').selectOption('updated-asc');
    const visibleYears=await page.locator('#project-table tr td:nth-child(4)').evaluateAll(cells=>cells.map(c=>Number(c.textContent)));
    assert.equal(visibleYears[0],2003,'oldest documented application comes first');
    assert.deepEqual(visibleYears,[...visibleYears].sort((a,b)=>a-b),'register is sorted oldest first');
    assert.ok(page.url().includes('sort=updated-asc'),'sort is saved in the URL');
    await page.locator('[data-view=grid]').click();
    assert.equal(await page.locator('#sort-grid').inputValue(),'updated-asc','atlas and register sorting are synchronized');
    assert.match(await page.locator('.project-card').first().innerText(),/2003/);
    await page.reload();
    assert.equal(await page.locator('#sort-grid').inputValue(),'updated-asc','sort survives reload');
    await page.locator('#sort-grid').selectOption('intervention');
    await page.locator('[data-view=list]').click();
    assert.equal(await page.locator('#sort-list').inputValue(),'intervention');
    assert.ok(page.url().includes('sort=intervention'));
    assert.equal(await page.locator('#missing-year,#photos-only').count(),0);
    assert.equal(await page.evaluate(()=>current.filter(missingInterventionYear).length),expectedCount-expectedDated);
    const registerHeaders=await page.locator('#view-list thead th').allTextContents();
    assert.deepEqual(registerHeaders,['Project','Canton','Construction year','Intervention year','Max span (m)','Structure','Intervention','Volume (m³)','Location']);
    assert.equal(await page.locator('#project-table tr').first().locator('td').count(),registerHeaders.length);
    const firstInterventions=await page.locator('#project-table tr td:nth-child(7)').allTextContents();
    assert.ok(firstInterventions.length>0&&firstInterventions.every(v=>v.trim()==='Strengthening'),'intervention sorting groups like applications together');
    for(const [key,column,direction] of [['built',3,1],['updated',4,-1],['span',5,-1]]){
      await page.locator('#sort-list').selectOption(key);
      const values=(await page.locator('#project-table tr td:nth-child('+column+')').allTextContents()).map(Number);
      assert.ok(values.length>0&&values.every(Number.isFinite));
      assert.deepEqual(values,[...values].sort((a,b)=>direction*(a-b)));
    }
    await page.locator('#sort-list').selectOption('photo');
    await page.locator('[data-view=list]').click();
    await page.locator('#search').fill('Pont de Peney');
    await page.locator('#intervention').selectOption('both');
    assert.equal(await page.locator('#project-table tr[data-project="CH-LI-PENEY"]').count(),1,'Peney is a combined strengthening and waterproofing intervention');
    assert.match(await page.locator('#project-table tr[data-project="CH-LI-PENEY"]').innerText(),/Strengthening \+ protection/);
    await page.locator('#search').fill('Chandelar');
    assert.equal(await page.locator('#project-table tr[data-project="CH-LI-CHANDELAR-2026"]').count(),1,'2026 Chandelar is combined strengthening and waterproofing');
    assert.equal(await page.locator('#project-table tr[data-project="CH-067"]').count(),0,'2014 protection-only record stays separate');
    await page.locator('#reset').click();
    // Check the register itself, including local deck repairs and non-deck work.
    for(const [role,ids] of [
      ['both',['CH-155','CH-170','CH-196','CH-277','CH-359','CH-360','CH-361','CH-376','CH-380','CH-MUEHL-ST','CH-LI-PORT','CH-LI-AULA-CEDRES']],
      ['strengthening',['CH-088']],
      ['protection',['CH-386']]
    ]){
      await page.locator('#intervention').selectOption(role);
      for(const id of ids){
        await page.locator('#search').fill(id);
        assert.equal(await page.locator('#project-table tr[data-project="'+id+'"]').count(),1,id+' appears under '+role);
      }
    }
    await page.locator('#reset').click();
    await page.locator('#search').fill('Monthey');
    const initial=await page.locator('#total-count').innerText();
    for(const v of ['grid','list']){
      await page.locator('[data-view='+v+']').click();
      assert.equal(await page.locator('#total-count').innerText(),initial);
      assert.equal(await page.locator('#search').inputValue(),'Monthey');
    }
    await page.locator('#reset').click();
    await page.locator('#search').fill('Peter Merian');
    await page.locator('#intervention').selectOption('protection');
    await metric(page,'#total-count',1);
    await page.locator('#project-table a').first().click();
    await page.locator('#profile h1').waitFor({state:'visible'});
    assert.ok(page.url().includes('project=CH-WEB-MERIAN'));
    await page.reload();
    await page.locator('#profile h1').waitFor({state:'visible'});
    assert.ok((await page.locator('#profile h1').innerText()).includes('Merian'));
    await page.locator('#profile .project-documentation').waitFor({state:'visible'});
    await page.getByRole('tab',{name:'Project register',selected:true}).waitFor({state:'visible'});
    assert.equal(await page.locator('#tab-list').getAttribute('aria-controls'),'profile');
    const profileViewport=page.viewportSize();
    for(const viewport of [profileViewport,{width:390,height:844}]){
      await page.setViewportSize(viewport);
      await page.locator('#atlas-content').evaluate(content=>{
        content.scrollIntoView({block:'start'});
        window.scrollBy(0,120);
      });
      const toolbar=await page.locator('.toolbar').boundingBox();
      assert.ok(toolbar&&Math.abs(toolbar.y)<=1,'Atlas tabs stay at the top while scrolling a project');
    }
    await page.setViewportSize(profileViewport);
    await page.getByRole('button',{name:'Back to atlas',exact:false}).click();
    assert.equal(await page.locator('#search').inputValue(),'Peter Merian');
    await page.locator('#project-table a').first().click();
    await page.getByRole('tab',{name:'Project atlas',exact:true}).click();
    await page.locator('#view-grid').waitFor({state:'visible'});
    assert.equal(await page.locator('#profile').isVisible(),false,'selecting a tab closes the project profile');
    assert.equal(await page.locator('#search').inputValue(),'Peter Merian');
    await page.locator('#reset').click();
    await metric(page,'#total-count',expectedCount);
    await page.locator('[data-view=grid]').click();
    assert.equal(await page.locator('.project-card').count(),Math.min(24,expectedCount));
    await page.locator('#reset').click();
    await page.locator('#from').selectOption('2024');
    await page.locator('#to').selectOption('2024');
    await metric(page,'#total-count',expected2024);
    await page.locator('[data-view=statistics]').click();
    assert.equal(await page.locator('#view-statistics .figure-export').count(),14);
    const svgFiles=await page.evaluate(()=>Array.from(document.querySelectorAll('#view-statistics svg'),source=>{
      const xml=figureSVG(source,source.getAttribute('aria-label'));
      const doc=new DOMParser().parseFromString(xml,'image/svg+xml');
      if(source.id.startsWith('cumulative-structure-') && !TYPES.every(t=>[...doc.querySelectorAll("text")].some(label=>label.textContent===t.name)))return false;
      return doc.documentElement.localName==='svg' && !doc.querySelector('parsererror') && !!doc.querySelector('text');
    }));
    assert.ok(svgFiles.length===14 && svgFiles.every(Boolean));
    const statsOrder=await page.locator('#view-statistics').evaluate(section=>
      Array.from(section.querySelectorAll('#count-chart, #volume-chart, #export, #cantons, #savings-heading'),node=>node.id));
    assert.deepEqual(statsOrder,['count-chart','volume-chart','export','cantons','savings-heading'],'Annual statistics precede the canton comparison and savings');
    assert.equal(await page.locator('#annual-table').count(),0,'annual data is available only as CSV, not an on-page table');
    assert.match(await page.locator('.savings-method').innerText(),/70 mm/);
    const thicknessChecks=await page.evaluate(()=>({
      fallback:atlasSavings({id:'CH-059',intervention:'both',volume:7}),
      tender:atlasSavings({id:'CH-451',intervention:'both',volume:null}),
      documented:atlasSavings({id:'CH-084',intervention:'both',volume:16.3}),
      projectSpecific:atlasSavings({id:'CH-401',intervention:'both',volume:180})
    }));
    assert.ok(Math.abs(thicknessChecks.fallback.area-100)<1e-7,'volume / 0.07 m gives equivalent area');
    assert.ok(Math.abs(thicknessChecks.fallback.carbon-83.5)<1e-7);
    assert.ok(Math.abs(thicknessChecks.fallback.cost-750000)<1e-7);
    assert.equal(thicknessChecks.fallback.method,'70 mm equivalent');
    assert.match(thicknessChecks.fallback.basis,/0\.07 m/);
    assert.equal(thicknessChecks.tender.area,null,'Unverified tender quantities cannot provide a savings area');
    assert.equal(thicknessChecks.documented.area,440,'documented areas are preserved');
    assert.equal(thicknessChecks.projectSpecific.area,4500,'documented 40 mm layer thickness is preserved');
    const newBridgeData=await page.evaluate(()=>({
      weggis:ATLAS_DETAILS['CH-WEB-RIEDSORT'],
      eichli:ATLAS_DETAILS['CH-WEB-STANS'],
      riedsortSavings:atlasSavings({id:'CH-WEB-RIEDSORT',intervention:'both',volume:18})
    }));
    assert.match(newBridgeData.weggis.thickness,/60 mm/);
    assert.equal(newBridgeData.riedsortSavings.area,300,'documented 60 mm Weggis layer takes precedence over 70 mm estimate');
    assert.ok(newBridgeData.weggis.photos.length>=2&&newBridgeData.weggis.photos.every(p=>p.credit.includes('Emch+Berger')&&p.source));
    assert.ok(newBridgeData.eichli.photos.some(p=>p.src.includes('Eichli_05')&&p.source),'correctly identified Eichli, not Tottikon, photograph');
    assert.match(newBridgeData.eichli.roleNote,/Tottikonstrasse.*liquid-applied waterproofing/);
    const solothurn=await page.evaluate(()=>({
      record:PROJECTS.find(p=>p.id==='CH-SO-2026'),
      detail:ATLAS_DETAILS['CH-SO-2026'],
      savings:atlasSavings({...PROJECTS.find(p=>p.id==='CH-SO-2026'),intervention:ATLAS_DETAILS['CH-SO-2026'].intervention})
    }));
    assert.equal(solothurn.record.volume,11,'the combined 11 m³ is not double-counted');
    assert.equal(solothurn.detail.intervention,'protection','Solothurn railway bridge works are protection-only');
    assert.equal(solothurn.savings,null,'protection-only projects are excluded from strengthening savings');
    assert.ok(solothurn.detail.photos.some(p=>p.credit==='Pegrila AG'&&p.src.includes('Solothurn_10_Einblick')));
    const chandelarData=await page.evaluate(()=>({
      old:ATLAS_DETAILS['CH-067'],
      current:ATLAS_DETAILS['CH-LI-CHANDELAR-2026'],
      oldRecord:PROJECTS.find(p=>p.id==='CH-067'),
      newRecord:PROJECTS.find(p=>p.id==='CH-LI-CHANDELAR-2026')
    }));
    assert.equal(chandelarData.old.intervention,'protection');
    assert.match(chandelarData.old.dimensions,/81 m length × 10\.50 m width/);
    assert.equal(chandelarData.oldRecord.volume,20);
    assert.ok(chandelarData.old.photos.some(p=>p.credit==='INGPHI SA'));
    assert.equal(chandelarData.current.intervention,'both','2026 motorway viaduct is a separate application');
    assert.equal(chandelarData.newRecord.volume,null,'2014 volume does not transfer to the 2026 viaduct');
    const sepeyData=await page.evaluate(()=>{
      const record=PROJECTS.find(p=>p.id==='CH-LI-SEPEY');
      const detail=ATLAS_DETAILS[record.id];
      return {record,detail,savings:atlasSavings({...record,intervention:detail.intervention})};
    });
    assert.equal(sepeyData.record.volume,160);
    assert.equal(sepeyData.savings.area,2300,'documented hydrodemolition-area proxy for Sépey');
    assert.match(sepeyData.savings.method,/proxy/);
    assert.match(sepeyData.detail.quantityNote,/69\.6 mm equivalent/);
    const madelon=await page.evaluate(()=>ATLAS_DETAILS['CH-455']);
    assert.ok(madelon.photos.some(p=>p.credit==='OPAN concept SA'&&p.src.includes('Still009')));
    assert.ok(madelon.references.some(r=>r.url==='https://www.youtube.com/watch?v=c7l3MJSgPbo'),'Madelon project video is attached to the correct profile');
    // Build the workbook from the same records as the published Atlas, only in this test browser.
    await page.addScriptTag({path:path.join(__dirname,'../bin/atlas-excel.js')});
    const conversions=[['CH-LI-KAEMMI',3750],['CH-LI-AMTSHAUS-II',34000+20000]];
    for(const [id,mass] of conversions){
      const p=atlasRows.find(row=>row.id===id);
      assert.equal(p.uhpfrcMassKg,mass);
      assert.equal(p.densityKgM3,2600);
      assert.ok(Math.abs(p.volume-mass/2600)<1e-8);
      const exported=await page.evaluate(id=>{
        const project=records.find(p=>p.id===id);
        const {headers,rows}=atlasWorkbookSheets([project]).find(s=>s.name==='Projects');
        return {volume:rows[0][headers.indexOf('UHPFRC\nm³')],notes:rows[0][headers.indexOf('Additional information')]};
      },id);
      assert.equal(exported.volume,p.volume);
      assert.match(exported.notes,/estimated from mass at 2,600 kg\/m³/);
    }
    const linkErrors=await page.evaluate(()=>{
      const errors=[];
      const sources=atlasWorkbookSheets(records).find(sheet=>sheet.name==='Sources');
      const exported=new Set(sources.links.map(link=>sources.rows[link.row-4][0]+' '+link.url));
      for(const p of records){
        const seen=new Set();
        for(const ref of p.details.references){
          const url=new URL(ref.url,ATLAS_PUBLIC_URL);
          if(url.protocol!=='https:') errors.push(p.id+' insecure '+url.href);
          if(seen.has(url.href)) errors.push(p.id+' duplicate '+url.href);
          if(!exported.has(p.atlasId+' '+url.href)) errors.push(p.id+' missing in Excel '+url.href);
          seen.add(url.href);
        }
      }
      return errors;
    });
    assert.deepEqual(linkErrors,[],'Atlas project links are distinct and included in the Excel sources');
    const annualDownload=page.waitForEvent('download');
    await page.locator('#export').click();
    const annualFile=await annualDownload;
    assert.equal(annualFile.suggestedFilename(),'swiss-uhpfrc-annual-statistics.csv');
    assert.equal(await annualFile.failure(),null);
    const annualCSV=fs.readFileSync(await annualFile.path(),'utf8');
    assert.ok(annualCSV.includes('"volume_coverage_percent"'),'CSV preserves volume coverage');
    for(const type of Object.keys(structureTypes))assert.ok(annualCSV.includes('"'+type+'_applications"'));
    assert.ok(annualCSV.includes('"intervention_year"'));
    assert.doesNotMatch(await page.locator('main').innerText(),/inventory (?:year|date)/i);
    assert.ok(annualCSV.includes('"2024","'+expected2024+'",'));
    assert.match(annualCSV,/"2003","0",/,'The active intervention-year filter applies to annual statistics');
    assert.equal(await page.locator('.filter-panel').isVisible(),true);
    await metric(page,'#total-count',expected2024);
    assert.match(await page.locator('#canton-summary').innerText(),new RegExp(expected2024+' matching applications'));
    await page.locator('#canton-perCapita').click();
    const nationalPopulation=9127125; // FSO STATPOP, 31 December 2025
    const nationalRate=count=>new RegExp('Swiss average '+(count*100000/nationalPopulation).toFixed(2).replace('.','\\.')+' per 100,000 residents$');
    assert.match(await page.locator('#canton-summary').innerText(),nationalRate(expected2024));
    await page.locator('#canton-density').click();
    await page.locator('[data-view=list]').click();
    assert.equal(await page.locator('#from').inputValue(),'2024');
    assert.equal(await page.locator('#to').inputValue(),'2024');
    await metric(page,'#total-count',expected2024);
    await page.locator('#reset').click();
    await page.locator('[data-view=statistics]').click();
    await metric(page,'#total-count',expectedCount);
    assert.equal(await page.locator('#canton-map path').count(),26);
    assert.equal(await page.locator('#canton-rows tr').count(),26);
    assert.ok(await page.locator('.canton-ranking').evaluate(n=>n.clientHeight>200));
    assert.equal(await page.locator('#canton-rows tr').first().getAttribute('data-code'),'BS');
    assert.match(await page.locator('#canton-detail').innerText(),/13\.53 per 100 km²/);
    await page.locator('#group-by').selectOption('type');
    assert.deepEqual(await page.locator('#chart-legend > span').allTextContents(),typeLabels);
    await page.locator('#structure').selectOption('infrastructure');
    await metric(page,'#total-count',atlasRows.filter(p=>p.type==='infrastructure').length);
    assert.equal(await page.locator('#cumulative-structure-count-chart path[fill-opacity]').count(),1);
    await page.locator('#structure').selectOption('');
    await page.locator('#group-by').selectOption('intervention');
    const interventionChartLabels=['Strengthening (incl. both)','Protection only','New construction','Not classified'];
    assert.deepEqual(await page.locator('#chart-legend > span').allTextContents(),interventionChartLabels);
    assert.deepEqual(await page.locator('#cumulative-legend > span').allTextContents(),interventionChartLabels);
    assert.deepEqual(await page.locator('#cumulative-structure-legend > span').allTextContents(),typeLabels);
    const checkCumulativeLayout=async columns=>{
      const pairs=await page.locator('.cumulative-pair').evaluateAll(nodes=>nodes.map(pair=>({
        columns:getComputedStyle(pair).gridTemplateColumns.split(' ').length,
        fits:[...pair.querySelectorAll('.chart-scroll')].every(box=>box.scrollWidth<=box.clientWidth+1)
      })));
      assert.equal(pairs.length,3);
      for(const pair of pairs)assert.deepEqual(pair,{columns,fits:true});
    };
    await checkCumulativeLayout(2);
    await page.locator('#canton-perCapita').click();
    assert.equal(await page.locator('#canton-rows tr').first().getAttribute('data-code'),'SZ');
    assert.equal(await page.locator('#canton-perCapita-head').getAttribute('aria-sort'),'descending');
    assert.match(await page.locator('#canton-summary').innerText(),nationalRate(expectedCount));
    const schwyzRate=(atlasRows.filter(p=>p.canton==='SZ').length*100000/170072).toFixed(2);
    assert.ok((await page.locator('#canton-detail').innerText()).split('\n').includes(schwyzRate+' per 100,000 residents'));
    assert.match(await page.locator('#canton-map path[data-code="ZG"]').getAttribute('aria-label'),/0\.00 per 100,000 residents/);
    const desktopSize=page.viewportSize();
    await page.setViewportSize({width:390,height:844});
    await checkCumulativeLayout(1);
    for(const selector of ['.canton-toggle','.canton-ranking','#cantons']){
      assert.ok(await page.locator(selector).evaluate(el=>el.scrollWidth<=el.clientWidth+1),selector+' fits the mobile viewport');
    }
    await page.setViewportSize(desktopSize);
    await page.locator('#canton-count').click();
    assert.equal(await page.locator('#canton-rows tr').first().getAttribute('data-code'),'VD');
    assert.match(await page.locator('#canton-detail').innerText(),new RegExp(atlasRows.filter(p=>p.canton==='VD').length+' projects'));
    await page.locator('#canton-rows tr[data-code="BE"] button').click();
    assert.equal(await page.locator('#canton-map path[data-code="BE"]').getAttribute('aria-pressed'),'true');
    await page.locator('#canton-map path[data-code="ZG"]').press('Enter');
    assert.match(await page.locator('#canton-detail').innerText(),/0 projects/);
    await page.locator('#canton-density').click();
    const cantonsDownload=page.waitForEvent('download');
    await page.locator('#export-cantons').click();
    const csvCantons=fs.readFileSync(await (await cantonsDownload).path(),'utf8').trim().split(/\r?\n/);
    assert.equal(csvCantons.length,27);
    assert.ok(csvCantons[0].endsWith('"permanent_residents_2025","projects_per_100000_residents"'));
    const cantonData=csvCantons.slice(1).map(row=>row.replaceAll('"','').split(','));
    assert.equal(cantonData.reduce((sum,row)=>sum+Number(row[8]),0),nationalPopulation);
    for(const row of cantonData)assert.equal(Number(row[9]),Number((Number(row[2])*100000/Number(row[8])).toFixed(6)));
    assert.equal(csvCantons.slice(1).reduce((total,r)=>total+Number(r.split(',')[2].replaceAll('"','')),0),expectedCount);
    assert.ok(csvCantons.some(r=>r.startsWith('"BS","Basel-Stadt","5","36.95"')));
    for(const id of ['count-chart','volume-chart']){
      const labels=await page.locator('#'+id+' text').allTextContents();
      assert.ok(labels.includes('2003')&&labels.includes('2026'));
    }
    await metric(page,'#total-count',expectedCount);
    const series=await page.evaluate(()=>summarize(records).map(d=>[d.year,d.count]));
    assert.equal(series.reduce((sum,[,n])=>sum+n,0),expectedDated);
    assert.equal(new Map(series).get(2024),expected2024);
    for(const [year,n] of series)assert.equal(n,atlasRows.filter(p=>p.year===year).length,'Intervention count for '+year);
    await download(page,'#export');
    await metric(page,'#savings-count',76);
    assert.equal(await page.locator('#savings-annual-table, #savings-total').count(),0,'Annual savings table has been removed');
    assert.match(await page.locator('#savings-coverage').innerText(),/67 \/ 76 quantified/);
    for(const id of ['cumulative-count-chart','cumulative-volume-chart','cumulative-structure-count-chart','cumulative-structure-volume-chart','volume-distribution-chart','thickness-distribution-chart','construction-year-distribution-chart','age-distribution-chart','span-distribution-chart','savings-chart','savings-cost-chart']){
      assert.equal(await page.locator('#'+id).isVisible(),true,id+' is visible');
      assert.ok(await page.locator('#'+id+' title').count()>0,id+' contains plotted data');
      assert.doesNotMatch(await page.locator('#'+id).innerHTML(),/NaN|Infinity/);
    }
    assert.ok(!(await page.locator('#span-distribution-chart text').allTextContents()).includes('Not classified'),'Unclassified span records are not plotted');
    assert.ok(!(await page.locator('#volume-distribution-chart text').allTextContents()).includes('Not classified'),'Unclassified volume records are not plotted');
    for(const id of ['span-distribution-chart','volume-distribution-chart','age-distribution-chart','thickness-distribution-chart','construction-year-distribution-chart']){
      const labels=await page.locator('#'+id+' text').allTextContents();
      assert.equal(labels.filter(x=>x==='Strengthening (incl. both)').length,1,id+' must combine strengthening');
      assert.ok(!labels.includes('Strengthening + protection')&&!labels.includes('Strengthening'),id+' must not separate strengthening categories');
    }
    assert.equal(await page.locator('.distribution-pair').filter({has:page.locator('#thickness-distribution-chart')}).locator('#construction-year-distribution-chart').count(),1,'Thickness and construction year share the same responsive two-column row');
    assert.equal(await page.locator('#thickness-distribution-chart').getAttribute('viewBox'),'0 0 720 172');
    assert.equal(await page.locator('#construction-year-distribution-chart').getAttribute('viewBox'),'0 0 720 172');
    const constructionLabels=await page.locator('#construction-year-distribution-chart text').allTextContents();
    assert.ok(constructionLabels.includes('Original construction year')&&constructionLabels.some(s=>/^Median \d{4}/.test(s)));
    assert.ok(!constructionLabels.includes('0'),'Construction-year axis must not start at year zero');
    const deckThicknessChecks=await page.evaluate(()=>{
      const values=records.map(p=>({p,t:atlasDeckThickness(p)})).filter(d=>d.t);
      return {n:values.length,allBridge:values.every(d=>['road','rail'].includes(d.p.type)),excluded:values.some(d=>ATLAS_THICKNESS_EXCLUSIONS[d.p.id]),
        strengtheningCandidates:records.filter(p=>thicknessCandidate(p)&&['strengthening','both'].includes(interventionOf(p).id)).length,
        savingsCandidates:records.filter(p=>atlasSavings(p)).length,
        velard:values.find(d=>d.p.id==='CH-321')?.t,gamsen:values.find(d=>d.p.id==='CH-239')?.t};
    });
    assert.ok(deckThicknessChecks.n>0&&deckThicknessChecks.allBridge&&!deckThicknessChecks.excluded);
    assert.equal(deckThicknessChecks.strengtheningCandidates,deckThicknessChecks.savingsCandidates,'Thickness strengthening population matches road/rail savings population');
    assert.ok(Math.abs(deckThicknessChecks.velard.mm-5.5/219.17*1000)<1e-7);
    assert.ok(Math.abs(deckThicknessChecks.gamsen.mm-25/520*1000)<1e-7);
    const cumulativeChecks=await page.evaluate(()=>{
      const stats=summarize(records),dated=records.filter(p=>Number.isFinite(p.interventionYear));
      const count=cumulativeSeries(stats,'count','byInterventionCombined'),volume=cumulativeSeries(stats,'volume','byInterventionCombined');
      const typeCounts=cumulativeSeries(stats,'count','byType'),typeVolumes=cumulativeSeries(stats,'volume','byType');
      const typeMatch=typeCounts.every((d,i)=>TYPES.every((type,j)=>{
        const rows=dated.filter(p=>p.type===type.id && p.interventionYear<=d.year);
        return d.values[j]===rows.length && Math.abs(typeVolumes[i].values[j]-sumVolume(rows))<1e-6;
      }));
      const total=s=>s.at(-1).values.reduce((sum,v)=>sum+v,0);
      const monotonic=s=>s.every((d,i)=>i===0||d.values.every((v,j)=>v>=s[i-1].values[j]));
      const saving=atlasSavingsTotals(dated);
      return {typeMatch,dated:dated.length,expectedVolume:sumVolume(dated),count:total(count),volume:total(volume),
        combinedCount:count.at(-1).values[0],expectedCombinedCount:dated.filter(p=>['strengthening','both'].includes(interventionOf(p).id)).length,
        combinedVolume:volume.at(-1).values[0],expectedCombinedVolume:sumVolume(dated.filter(p=>['strengthening','both'].includes(interventionOf(p).id))),
        monotonic:monotonic(count)&&monotonic(volume),carbon:saving.carbon,cost:saving.cost,known:saving.known};
    });
    assert.equal(cumulativeChecks.typeMatch,true);
    assert.equal(cumulativeChecks.count,expectedDated);
    assert.equal(cumulativeChecks.count,cumulativeChecks.dated);
    assert.ok(Math.abs(cumulativeChecks.volume-cumulativeChecks.expectedVolume)<1e-6);
    assert.equal(cumulativeChecks.monotonic,true);
    assert.equal(cumulativeChecks.combinedCount,cumulativeChecks.expectedCombinedCount);
    assert.ok(Math.abs(cumulativeChecks.combinedVolume-cumulativeChecks.expectedCombinedVolume)<1e-6);
    assert.match(await page.locator('#savings-chart rect title').last().textContent(),new RegExp(cumulativeChecks.known+'\\s*/'));
    assert.match(await page.locator('#savings-cost-chart rect title').last().textContent(),new RegExp(cumulativeChecks.known+'\\s*/'));
    const bridgeStats=await page.evaluate(()=>({
      totals:atlasSavingsTotals(records),
      footbridges:records.filter(p=>p.type==='footbridge'&&atlasSavings(p)).length,
      rail:records.filter(p=>p.type==='rail'&&atlasSavings(p)).length
    }));
    assert.equal(bridgeStats.footbridges,0);
    assert.equal(bridgeStats.rail,7);
    // Revised 70 mm proxies for Weidenholz, Habsburg, Schrähbach and Wil add 15.73 m³ / 0.07 m.
    assert.equal(Math.round(bridgeStats.totals.area),150075);
    const savingsFile=page.waitForEvent('download');
    await page.locator('#export-savings').click();
    const savingsCSV=fs.readFileSync(await (await savingsFile).path(),'utf8');
    assert.ok(savingsCSV.includes('"intervention_year"'));
    assert.equal((savingsCSV.match(/"road-and-rail"/g)||[]).length,76);
    assert.doesNotMatch(savingsCSV,/"footbridge"|"CH-188"|"CH-334"|"CH-389"/);
    const excelDownload=page.waitForEvent('download');
    await page.evaluate(()=>downloadAtlasExcel(records));
    const excelFile=await excelDownload;
    assert.equal(excelFile.suggestedFilename(),'swiss-uhpfrc-atlas.xlsx');
    assert.equal(await excelFile.failure(),null);
    const xlsx=fs.readFileSync(await excelFile.path());
    assert.equal(xlsx.readUInt32LE(0),0x04034b50);
    assert.ok(xlsx.includes('xl/worksheets/sheet5.xml'));
    assert.doesNotMatch(xlsx.toString('utf8'),/linkedin\.com\/(?:company|in|school|showcase)\//i,'no generic LinkedIn sources in Excel');
    const workbookTypes=await page.evaluate(()=>atlasWorkbookSheets(records).find(s=>s.name==='Projects').rows.map(row=>[row[0],row[5]]));
    const exportedTypes=new Map(workbookTypes);
    for(const p of atlasRows)assert.equal(exportedTypes.get(numberFor.get(p.id)),structureTypes[p.type],p.id);
    const citations=await page.evaluate(()=>atlasWorkbookSheets(records).find(s=>s.name==='Sources').links.map(l=>l.url));
    assert.equal(citations.filter(u=>u.includes('7511772223217582080')).length,5,'All five projects in the Stettler photo series cite the same post');
    assert.equal(citations.filter(u=>u.includes('7491070691660767232')).length,1,'The construction start post concerns only the Limpachkanal bridge');
    assert.ok(!citations.some(u=>/\/(?:www\.)?(?:mapcarta\.com|geonames\.org|getty\.edu)\//i.test(u)),'Exclude generic locality lookups from project sources');
    assert.ok(citations.some(u=>u.endsWith('AHADUR-UHFB.pdf#page=10')),'Wipkingerbrücke has a direct brochure page');
    assert.ok(citations.some(u=>u.includes('7442922305317437441')),'Uerikon has its own post');
    assert.ok(xlsx.includes('autoFilter ref="A3:AN'+(atlasRows.length+3)+'"'),'Filter covers all 40 project fields');
    // The Atlas writes uncompressed XLSX entries. Check the actual saved sheet and column outline.
    const xmlStart=xlsx.indexOf('<worksheet '),xmlEnd=xlsx.indexOf('</worksheet>',xmlStart);
    assert.ok(xmlStart>=0 && xmlEnd>xmlStart);
    const projectSheet=await page.evaluate(xml=>{
      const doc=new DOMParser().parseFromString(xml,'application/xml');
      if(doc.querySelector('parsererror'))throw Error('Invalid project sheet XML');
      const columns=Array.from(doc.querySelectorAll('cols col'));
      const values=Array.from(doc.querySelectorAll('sheetData row')).slice(2).map(row=>
        Array.from(row.querySelectorAll('c'),c=>c.textContent));
      return {values,hidden:columns.filter(c=>c.getAttribute('hidden')==='1'&&c.getAttribute('outlineLevel')==='1').map(c=>+c.getAttribute('min'))};
    },xlsx.toString('utf8',xmlStart,xmlEnd+'</worksheet>'.length));
    assert.deepEqual(projectSheet.hidden,Array.from({length:15},(_,i)=>26+i));
    const [fields,...numberedRows]=projectSheet.values;
    assert.ok(numberedRows.every(r=>r.length===40 && new URL(r[39]).searchParams.get('project')===r[0]));
    const orderedIds=[...keyFor.keys()].sort((a,b)=>a-b);
    assert.deepEqual(numberedRows.map(r=>+r[0]),orderedIds);
    const coverage=await page.evaluate(()=>atlasWorkbookSheets(records).map(sheet=>({
      name:sheet.name,ids:[...new Set(sheet.rows.map(r=>r[0]))],
      namesMatch:sheet.rows.every(r=>index.get(String(r[0]))?.name===r[1])
    })));
    assert.deepEqual(coverage.map(sheet=>sheet.name),['Projects','Evidence','Details','Notes','Sources']);
    for(const sheet of coverage){
      assert.deepEqual(sheet.ids,orderedIds,sheet.name+' includes all applications in ID order');
      assert.ok(sheet.namesMatch,sheet.name+' IDs match the project names');
    }
    // Keep checking evidence against the original inventory keys.
    const projectRows=numberedRows.map(r=>[keyFor.get(+r[0]),...r.slice(1)]);
    assert.deepEqual(fields.slice(36),['Additional information','References and provenance','Photo credits and sources','Profile URL']);
    assert.deepEqual(fields.slice(3,5),['Construction\nyear','Intervention\nyear']);
    assert.deepEqual(fields.slice(7,11),['Length\nm','Width\nm','Max span\nm','Bridge area\nm²']);
    assert.equal(projectRows.find(r=>r[0]==='CH-WEB-TAMINA')[1],'Taminabrücke (Bad Ragaz)');
    const historyById=new Map(projectRows.map(r=>[r[0],[r[3],r[4],r[9]]]));
    assert.deepEqual(historyById.get('CH-375'),['1958','2023','34.5']);
    assert.deepEqual(historyById.get('CH-287'),['2021','2021','6.1']);
    assert.ok(!fields.some(f=>/inventory\s+year/i.test(f)));
    assert.deepEqual(historyById.get('CH-413'),['2023','2023','42']);
    const detailsYears=await page.evaluate(()=>atlasWorkbookSheets(records).find(s=>s.name==='Details').rows.map(r=>[r.at(-1),r[6],r[0]]));
    for(const [key,,id] of detailsYears)assert.equal(keyFor.get(id),key);
    const interventionById=new Map(detailsYears);
    assert.equal(detailsYears.filter(r=>r[1]!=null).length,expectedDated);
    assert.equal(interventionById.get('CH-413'),2023);
    assert.equal(interventionById.get('CH-085'),2014);
    for(const [id,year] of detailsYears)assert.equal(String(year??''),historyById.get(id)[1],id+' dates match on both sheets');
    assert.equal(projectRows.filter(r=>/carte test, projets réalisés, G\d+/.test(r[37])).length,368);
    const finhautSources=projectRows.find(r=>r[0]==='CH-368')[37];
    for(const cell of ['G347','G357'])assert.ok(finhautSources.includes(cell));
    assert.doesNotMatch(xlsx.toString('utf8'),/inventory (?:year|date)/i);
    const newBuildIds=new Set(await page.evaluate(()=>records.filter(p=>atlasStructureHistory(p).newBuild).map(p=>p.id)));
    const builds=projectRows.filter(r=>newBuildIds.has(r[0]));
    assert.equal(builds.length,newBuildIds.size);
    assert.deepEqual(builds.filter(r=>!r[3]).map(r=>r[0]).sort(),['CH-460','CH-461'],'Only the two undated new builds lack a year');
    for(const r of builds)assert.equal(r[3],r[4],r[0]+' new build shares construction and intervention year');
    assert.equal(projectRows.filter(r=>!r[4]).length,expectedCount-expectedDated);
    for(const [id,year] of [
      ['CH-WEB-BROC',2024],['CH-LI-AMTSHAUS-II',2025],['CH-WEB-SCHILTHORN-GOODS',2025],
      ['CH-LI-CHANDELAR-2026',2026],['CH-WEB-RESAG',2026],['CH-LI-VALAIS-FOUNDATIONS',2026]
    ])assert.equal(interventionById.get(id),year,id+' confirmed intervention year');
    for(const [id,built,finished] of [
      ['CH-240','2020','2020'],['CH-460','',''],['CH-326','1910','2022'],['CH-354','2023','2023'],
      ['CH-084','1921','2016'],['CH-223','1977','2020'],['CH-LI-PORT','1938','2022'],
      ['CH-LI-BIEL-METT','','2022'],['CH-LI-UNITH','1982','2026'],['CH-LI-AULA-CEDRES','1962','2026'],
      ['CH-LI-ERVERATTE','','2026'],['CH-LI-HUESENBACH','2025','2025'],['CH-LI-KOBIBODEN','2025','2025'],['CH-LI-PRAILLON','1950','2025'],['CH-LI-VERNIER','2025','2025']
    ])assert.deepEqual(historyById.get(id).slice(0,2),[built,finished],id+' end of works');
    assert.deepEqual(historyById.get('CH-085'),['1969','2014','104']);
    assert.deepEqual(historyById.get('CH-068'),['1969','2015','104']);
    assert.deepEqual(historyById.get('CH-384'),['1972','2023','8']);
    assert.equal(historyById.get('CH-241')[2],'','Do not substitute deck length for an unknown span');
    for(const r of projectRows){
      if(r[3]&&r[4])assert.ok(+r[3]<=+r[4],r[0]+' chronology');
      if(r[7]&&r[9])assert.ok(+r[7]>=+r[9],r[0]+' maximum span within total length');
    }
    assert.equal(fields.filter(f=>/area/i.test(f)).length,1);
    const dimensions=new Map(projectRows.map(r=>[r[0],[r[7],r[8],r[10]]]));
    assert.deepEqual(dimensions.get('CH-WEB-TAMINA'),['33.2','11','365.2']);
    assert.deepEqual(historyById.get('CH-372'),['1960','2022','38'],'Nyon construction predates opening');
    assert.equal(historyById.get('CH-262')[0],'1746','Saint-Jean masonry crossing');
    assert.equal(historyById.get('CH-296')[0],'','Two approach bridges have different construction years');
    assert.deepEqual(dimensions.get('CH-010'),['10','7.71','77.1']);
    assert.deepEqual(dimensions.get('CH-198'),['40.95','12.16','497.952']);
    for(const id of ['CH-100','CH-382'])assert.deepEqual(dimensions.get(id),['128.1','10.4','1332.24']);
    for(const id of ['CH-090','CH-141','CH-142','CH-143','CH-148'])assert.equal(dimensions.get(id)[2],'',id+' unresolved deck area');
    assert.ok(await page.evaluate(()=>['CH-010','CH-039','CH-137','CH-262','CH-382'].every(id=>!atlasDeckThickness(records.find(p=>p.id===id)))));
    assert.deepEqual(dimensions.get('CH-379'),['19','','']);
    assert.deepEqual(dimensions.get('CH-375'),['58.14','7.9','459.306']);
    assert.deepEqual(dimensions.get('CH-287'),['6.6','5.7','37.62']);
    assert.deepEqual(dimensions.get('CH-101'),['443','9.5','4208.5']);
    assert.equal(dimensions.get('CH-273')[0],'','A clear span does not establish length');
    assert.equal(dimensions.get('CH-WEB-RIEDSORT')[2],'','Screening proxies stay out of bridge geometry');
    const assessedAreas=await page.evaluate(()=>Object.entries(ATLAS_PROJECT_METRICS).filter(([,v])=>v.lca).map(([id,v])=>[id,v.lca.area]));
    assert.equal(assessedAreas.length,20);
    for(const [id,area] of assessedAreas)assert.equal(Number(dimensions.get(id)[2]),area,id+' LCA denominator');
    assert.equal(await page.evaluate(()=>atlasSavings(records.find(p=>p.id==='CH-375')).area),459.306);
    const rows=new Map(projectRows.map(r=>[r[0],{
      lca_gwp_kgco2e_m2:r[12],material_cost_chf_m2:r[18],uhpfrc_or_partial_works_cost_chf_m2:r[16],
      total_cost_chf_m2:r[14],unclassified_reported_cost_chf_m2:r[20],cost_scope_basis_and_sources:r[34]
    }]));
    assert.equal(rows.size,expectedCount);
    assert.ok(!rows.has('CH-LI-LUZERN-BAHNHOF'),'Excluded street furniture must stay out of the workbook');
    assert.equal(fields.length,40,'Project register includes amounts alongside rates');
    assert.equal(fields[34],'Cost scope, basis and sources');
    assert.equal(rows.get('CH-307').lca_gwp_kgco2e_m2,'130.41');
    assert.equal(rows.get('CH-413').lca_gwp_kgco2e_m2,'1087.14');
    assert.equal(rows.get('CH-083').material_cost_chf_m2,'496.82');
    assert.equal(rows.get('CH-040').total_cost_chf_m2,'1940');
    assert.equal(rows.get('CH-085').total_cost_chf_m2,'1360');
    assert.equal(rows.get('CH-068').total_cost_chf_m2,'1360');
    assert.equal(rows.get('CH-085').material_cost_chf_m2,'','Partial works are not material-only');
    assert.equal(rows.get('CH-456').lca_gwp_kgco2e_m2,'','Uncalculated LCA stays empty');
    assert.equal(rows.get('CH-456').total_cost_chf_m2,'','Unreported cost stays empty');
    assert.equal([...rows.values()].filter(row=>row.lca_gwp_kgco2e_m2!=='').length,20);
    assert.equal(rows.get('CH-357').total_cost_chf_m2,'600');
    assert.equal(rows.get('CH-357').material_cost_chf_m2,'');
    await page.locator('[data-view=list]').click();
    assert.equal(await page.locator('.filter-panel').isVisible(),true);
    await metric(page,'#total-count',expectedCount);
    await page.locator('#search').fill('CH-357');
    const subset=await page.evaluate(()=>atlasWorkbookSheets(sorted()).map(s=>[s.name,s.rows.length,s.rows.every(r=>r[0]===ATLAS_IDS['CH-357'])]));
    assert.deepEqual(subset.slice(0,4),[['Projects',1,true],['Evidence',1,true],['Details',1,true],['Notes',1,true]]);
    assert.ok(subset[4][1]>0&&subset[4][2]);
    assert.equal(await page.locator(excelControls).count(),0,'Filters must not expose the workbook');
    const filteredFile=page.waitForEvent('download');
    await page.evaluate(()=>downloadAtlasExcel(sorted(),'-filtered'));
    assert.ok(fs.readFileSync(await (await filteredFile).path()).includes('autoFilter ref="A3:AN4"'));
    const allFile=page.waitForEvent('download');
    await page.evaluate(()=>downloadAtlasExcel(records));
    assert.ok(fs.readFileSync(await (await allFile).path()).includes('autoFilter ref="A3:AN'+(expectedCount+3)+'"'));
    await page.locator('#search').fill(String(numberFor.get('CH-357')));
    assert.deepEqual(await page.evaluate(()=>current.map(p=>p.id)),['CH-357']);
    await page.locator('#reset').click();
    const rateFields=['material_cost_chf_m2','uhpfrc_or_partial_works_cost_chf_m2','total_cost_chf_m2','unclassified_reported_cost_chf_m2'];
    const priced=[...rows.values()].filter(r=>rateFields.some(k=>r[k]!==''));
    assert.equal(priced.length,47);
    assert.equal(priced.reduce((n,r)=>n+rateFields.filter(k=>r[k]!=='').length,0),61);
    for(const [id,works,total] of [
      ['CH-070','200','2150'],['CH-118','','1600'],['CH-042','2300',''],['CH-307','227.27','972.52'],
      ['CH-239','576.92',''],['CH-222','1123.65','4238.42'],['CH-343','','3600'],['CH-354','','11000'],
      ['CH-412','','8000'],['CH-355','',''],['CH-407','',''],['CH-413','',''],['CH-101','','']
    ]){
      assert.equal(rows.get(id)[rateFields[1]],works,id+' works');
      assert.equal(rows.get(id)[rateFields[2]],total,id+' total');
    }
    assert.equal(rows.get('CH-239')[rateFields[3]],'1667.71');
    assert.match(rows.get('CH-407').cost_scope_basis_and_sources,/2,438,258.95/);
    const findings=await page.evaluate(()=>atlasWorkbookSheets(records).find(s=>s.name==='Evidence').rows);
    const evidenceRows=findings.map(r=>[keyFor.get(r[0]),...r.slice(1)]);
    const noData=evidenceRows.filter(r=>r[2]==='No data');
    assert.ok(noData.every(r=>r.slice(3).every(v=>v==null)));
    assert.ok(noData.every(r=>evidenceRows.filter(x=>x[0]===r[0]).length===1));
    for(const r of evidenceRows.filter(r=>r[3]==='GWP'))assert.equal(String(r[11]),rows.get(r[0]).lca_gwp_kgco2e_m2);
    const contextRows=evidenceRows.filter(r=>r[2]==='Context only');
    const amounts=new Map(projectRows.map(r=>[r[0],r]));
    assert.deepEqual(fields.slice(13,17),['Total cost\nCHF','Total cost\nCHF/m²','Partial works\nCHF','Partial works\nCHF/m²']);
    assert.deepEqual(amounts.get('CH-407').slice(13,15),['2438258.95','']);
    assert.deepEqual(amounts.get('CH-307').slice(13,17),['27600000','972.52','5000000','227.27']);
    assert.equal(amounts.get('CH-083')[17],'19500');
    assert.equal(amounts.get('CH-101')[13],'','Approved credit is not a final cost');
    assert.equal(amounts.get('CH-101')[22],'5450000');
    assert.equal(amounts.get('CH-350')[13],'','A rate alone does not establish a total');
    assert.equal(amounts.get('CH-068')[21],'');
    assert.equal(amounts.get('CH-SO-2026')[21],'889857.8');
    assert.deepEqual(historyById.get('CH-SO-2026'),['','2026','']);
    assert.deepEqual(dimensions.get('CH-SO-2026'),['','','']);
    for(const id of ['CH-452','CH-LI-CHERNAT','CH-462']) assert.ok(!amounts.has(id),'Pending project excluded from workbook: '+id);
    for(const id of ['CH-451','CH-457','CH-458','CH-459']) assert.equal(amounts.get(id)[11],'','Unverified design volume excluded: '+id);
    assert.equal(amounts.get('CH-436')[11],'30','Availles retains the original inventory volume');
    assert.equal(await page.evaluate(()=>[444,493,514].some(id=>index.has(String(id)))),false);
    assert.equal(amounts.get('CH-LI-ESCHENBERG')[22],'6830000');
    assert.equal(amounts.get('CH-LI-FREGNOLEY')[22],'');
    assert.equal(amounts.get('CH-085')[21],'68000000');
    assert.equal(projectRows.filter(r=>r[21]==='4650000').length,1);
    for(const r of evidenceRows.filter(r=>r[10])){
      const j=fields.indexOf(r[10]+'\nCHF');
      assert.ok(j>=0 && amounts.get(r[0])[j]===String(r[4]),r[0]+' '+r[10]+' matches evidence');
    }
    assert.equal(evidenceRows.filter(r=>r[4]===4650000).length,1,'Merged tender recorded once');
    assert.equal(evidenceRows.filter(r=>r[4]===68000000).length,1,'Chillon amount recorded once');
    assert.ok(contextRows.some(r=>r[0]==='CH-222'&&r[4]===78900&&r[5]===35&&r[6]===2254.29));
    assert.ok(evidenceRows.some(r=>r[0]==='CH-222'&&r[3]==='Total cost'&&r[4]===155463&&r[5]===36.6795));
    assert.ok(evidenceRows.every(r=>r[3]!=='GWP'||(r[6]===null&&r[5]===null)));
    for(const id of ['CH-141','CH-142','CH-143','CH-183','CH-184','CH-185']){
      assert.ok(rateFields.every(k=>rows.get(id)[k]===''));
      assert.match(rows.get(id).cost_scope_basis_and_sources,/Shared tender/);
    }
    // Save beside the uploaded browser report directory, never in the website or the report itself.
    await excelFile.saveAs(path.resolve('test-results/swiss-uhpfrc-atlas.xlsx'));
    const exportPhotos=await page.evaluate(()=>({croix:ATLAS_DETAILS['CH-456'].photos,sepey:ATLAS_DETAILS['CH-LI-SEPEY'].photos}));
    assert.ok(exportPhotos.croix.some(p=>p.credit==='Ingphi'&&p.src.includes('croix-dor-ingphi')));
    assert.equal(exportPhotos.sepey.filter(p=>p.credit==='Frutiger').length,2);
    await page.locator('[data-view=lca]').click();
    assert.equal(await page.locator('#view-lca').isVisible(),true);
    assert.equal(await page.locator('[data-view=lca]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('.filter-panel').isVisible(),false);
    assert.equal(await page.locator('#view-statistics').isVisible(),false);
    assert.match(await page.locator('#lca-new-designs').innerText(),/15\.878/);
    assert.match(await page.locator('#lca-strengthening').innerText(),/179\.8/);
    assert.deepEqual(await page.locator('#view-lca .lca-group').evaluateAll(nodes=>nodes.map(node=>node.id)),['lca-strengthening','lca-new-designs']);
    assert.equal(await page.locator('#lca-fruttli-2023, #lca-luteren, #lca-riddes, #lca-overpasses, #lca-zurich-airport').count(),0,'no duplicate, potentially overlapping, unrealized or non-strengthening cases');
    assert.equal(await page.locator('#view-lca details[open]').count(),0);
    assert.equal(await page.locator('#view-lca .lca-method').count(),5);
    assert.equal(await page.locator('#tab-lca').innerText(),'LCA / LCC');
    assert.equal(await page.locator('#deck-gwp a').count(),16);
    assert.equal(await page.locator('#deck-cost a').count(),14);
    assert.equal(await page.locator('#bridge-costs,#cost-rows,#cost-csv,a[href="#bridge-costs"]').count(),0);
    assert.equal(await page.locator('#deck-comparison .figure-export').count(),2);
    assert.ok(await page.evaluate(()=>[...deckEvidence.carbon,...deckEvidence.cost].every(({p})=>['road','rail'].includes(p.type)&&['strengthening','both'].includes(p.intervention))));
    await page.locator('#deck-sample').selectOption('paired');
    for(const id of ['deck-cost','deck-gwp']){
      assert.equal(await page.locator('#'+id+' a').count(),9);
      assert.ok(await page.evaluate(id=>{
        const doc=new DOMParser().parseFromString(figureSVG(document.getElementById(id),id),'image/svg+xml');
        return !doc.querySelector('parsererror') && doc.querySelectorAll('circle').length===9;
      },id));
    }
    await page.locator('#deck-sample').selectOption('all');
    const method=page.locator('#lca-ferpecle .lca-method');
    await method.locator('summary').click();
    assert.ok(await method.locator('a').first().isVisible());
    await method.locator('summary').click();
    assert.ok(await page.locator('#lca-ferpecle a[href*="CH-375"]').isVisible());
    const chart17=page.locator('#lca-17-projects-plot .lca-data-row');
    assert.equal(await chart17.count(),16,'only strengthening cases have individual named bars');
    const plotData=await chart17.evaluateAll(rows=>rows.map(row=>({name:row.dataset.project,total:Number(row.dataset.total),componentSum:[...row.querySelectorAll('[data-value]')].reduce((sum,segment)=>sum+Number(segment.dataset.value),0),components:row.querySelectorAll('[data-value]').length})));
    assert.equal(new Set(plotData.map(row=>row.name)).size,16);
    assert.ok(plotData.every(row=>row.components===9&&Math.abs(row.total-row.componentSum)<1e-8),'all component totals reconcile to the supplied worksheet');
    assert.ok(Math.abs(plotData.reduce((sum,row)=>sum+row.total,0)/16-167.12218535312263)<1e-8);
    assert.ok(Math.abs(Math.min(...plotData.map(row=>row.total))-120.15504169892051)<1e-8);
    assert.ok(Math.abs(Math.max(...plotData.map(row=>row.total))-225.82357804185455)<1e-8);
    assert.equal(await page.locator('#lca-17-projects-plot a[href*="project=CH-085"]').count(),1);
    assert.equal(await page.locator('#lca-17-projects-plot a[href*="project=CH-068"]').count(),1);
    assert.equal(await page.locator('#lca-new-projects-plot .lca-data-row').count(),3,'Mély and both conventional references shown separately from strengthening');
    assert.match(await page.locator('#lca-new-projects-plot').innerText(),/PS Mély/);
    const reductions=await chart17.locator('.lca-data-total small').allTextContents();
    assert.deepEqual(reductions,['−88%','−89%','−89%','−83%','−83%','−83%','−83%','−86%','−85%','−83%','−83%','−83%','−83%','−86%','−79%','−86%']);
    assert.equal(await page.locator('#lca-strengthening-17 .lca-data-table tbody tr').count(),16);
    assert.equal(await page.locator('#lca-strengthening-17 a[href*="project=CH-331"]').count(),0);
    assert.match(await page.locator('#lca-strengthening-17 .lca-highlight').innerText(),/167\.1/);
    assert.equal(await page.locator('#lca-17-projects-figure').count(),0);
    assert.equal(await page.locator('#lca-strengthening-17').count(),1);
    assert.equal(await page.locator('#lca-strengthening [data-estimate-id]').count(),0,'additional preliminary LCA estimates removed');
    assert.equal(await page.locator('#lca-strengthening [data-estimate-plot], #lca-estimate-appendix, #lca-visible-estimate-table').count(),0,'screening chart and tables removed');
    assert.equal(atlasRows.find(row=>row.id==='CH-063').volume,130);
    assert.equal(atlasRows.find(row=>row.id==='CH-063').intervention,'protection');
    const ferpecle=await page.locator('#lca-ferpecle').innerText();
    assert.match(ferpecle,/widening project/i);
    assert.match(ferpecle,/5\.3 m/);
    assert.match(ferpecle,/7\.9 m/);
    assert.match(ferpecle,/−55%/);
    assert.match(page.url(),/view=lca/);
    await page.reload();
    await page.locator('#view-lca').waitFor({state:'visible'});
    const guideViewport = page.viewportSize();
    const guide = page.locator('#view-uhpfrc');
    await page.getByRole('tab',{name:'What is UHPFRC?',exact:true}).click();
    assert.match(page.url(), /view=uhpfrc/);
    await page.reload();
    await guide.waitFor({state:'visible'});
    assert.equal(await page.locator('.filter-panel, .metrics').evaluateAll(nodes=>nodes.every(node=>node.hidden)),true);
    assert.equal(await guide.locator('a[href="/research-themes/#regenerative-strengthening"]').count(),1);
    assert.equal(await guide.locator('a[href="/assets/tools/uhpfrc-mix/"]').count(),1);
    assert.match(await guide.locator('#sia-2052').innerText(),/SIA 2052/);
    assert.equal(await guide.locator('#sia-2052 + p a[href^="https://shop.sia.ch/"]').innerText(),'SIA/TS 2052:2026');
    assert.match(await guide.locator('.guide-properties').innerText(),/SIA 2052:2016/);
    assert.match(await guide.locator('.guide-method').innerText(),/SIA\/TS 2052:2026/);
    assert.deepEqual(await guide.locator('.guide-terms dt').allTextContents(),['French · CFUP','French · BFUP','German · UHFB','US English · UHPC']);
    assert.match(await guide.locator('.guide-copy').first().innerText(),/service tensile strain limit of 1[.]0‰/);
    assert.match(await guide.locator('.guide-properties dl').innerText(),/2–5‰/);
    const strengths=guide.locator('.guide-properties dl > div').filter({hasText:'Characteristic'});
    assert.deepEqual(await strengths.locator('dt').allTextContents(),['Characteristic tensile strength','Characteristic compressive strength']);
    assert.deepEqual(await strengths.locator('dd strong').allTextContents(),['10–12 MPa','140–180 MPa']);
    assert.match(await guide.locator('.guide-method').innerText(),/40–80 mm/);
    const laws=guide.locator('.guide-laws svg[role="img"]');
    assert.equal(await laws.count(),2);
    assert.deepEqual(await laws.locator('title').allTextContents(),['UHPFRC in tension','UHPFRC in compression']);
    assert.match(await guide.locator('.guide-copy p').first().innerText(),/water-to-cement ratio.*0\.15 and 0\.20/);
    assert.equal(await guide.locator('#guide-props').innerText(),'Mechanical properties');
    assert.match(await guide.locator('#guide-props + p').innerText(),/3%.*250–300 kg\/m³/);
    assert.match(await guide.locator('.guide-method').innerText(),/steel reinforcing bars \(rebars\)/);
    assert.equal(await guide.locator('.guide-method p').filter({hasText:'For structural strengthening,'}).innerText(),
      'For structural strengthening, steel reinforcing bars (rebars) are incorporated into the UHPFRC overlay. These bars complement the UHPFRC tensile strength and increase the tensile resistance of the reinforced layer (R-UHPFRC).');
    assert.equal(await guide.locator('.guide-method-intro a[href$="#page=47"]').innerText(),'Section 5.3.1');
    assert.match(await guide.locator('.guide-method').innerText(),/cantilever root/);
    await guide.locator('.guide-model summary').click();
    await guide.locator('.guide-model p').first().waitFor({state:'visible'});
    const execution=guide.locator('.guide-execution');
    assert.equal(await execution.locator('ol > li').count(),5);
    assert.match(await execution.locator('ol').innerText(),/70% of its mean 28-day compressive strength/);
    assert.match(await execution.locator('ol').innerText(),/5–7 days/);
    assert.match(await execution.locator('aside').innerText(),/SN EN 1542/);
    assert.equal(await execution.locator('a[href*="astra-82022-fr.pdf#page="]').count(),7);
    const guideImages=guide.locator('figure img');
    assert.equal(await guideImages.count(),6);
    assert.equal(await guide.locator('.guide-method figure img[src^="guide/bruehwiler-2026-"]').count(),3);
    assert.equal(await guide.locator('.guide-method a[href$="astra-82022-fr.pdf#page=41"]').count(),1);
    assert.equal(await execution.locator('figure img[src="guide/bridge-intervention-bertola.webp"]').count(),1);
    assert.equal(await execution.locator('aside dl > div').count(),3);
    for (const image of await guideImages.all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(img=>img.decode());
    }
    assert.ok(await guideImages.evaluateAll(images=>images.every(img=>img.naturalWidth>0&&img.alt&&img.closest('a').href===img.src)));
    await page.setViewportSize({width:390,height:844});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'UHPFRC guide fits mobile viewport');
    await page.setViewportSize(guideViewport);
    const methodView=page.locator('#view-methodology');
    await page.getByRole('tab',{name:'Atlas methodology',exact:true}).click();
    assert.match(page.url(), /view=methodology/);
    await page.reload();
    await methodView.waitFor({state:'visible'});
    assert.equal(await page.locator('.filter-panel, .metrics').evaluateAll(nodes=>nodes.every(node=>node.hidden)),true);
    assert.match(await methodView.locator('.method-overview').innerText(),/façade panels, drainage channels, utility vaults/);
    assert.equal(await methodView.locator('#method-coverage dd').count(),4);
    assert.ok((await methodView.locator('#method-coverage dd').nth(1).innerText()).includes(atlasRows.filter(p=>Number.isFinite(p.volume)).length+' / '+expectedCount));
    assert.equal(await methodView.locator('.method-case a[href*="project="]').count(),8);
    assert.ok(await methodView.locator('.method-case a[href*="project="]').evaluateAll(links=>links.every(a=>index.has(new URL(a.href).searchParams.get('project')))));
    await page.setViewportSize({width:390,height:844});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'Atlas methodology fits mobile viewport');
    await methodView.getByRole('link',{name:'Suhre footbridge'}).click();
    await page.locator('#profile').waitFor({state:'visible'});
    assert.match(await page.locator('#profile').innerText(),/Suhre/);
    await page.goBack();
    await methodView.waitFor({state:'visible'});
    await page.setViewportSize(guideViewport);
    const documentation = page.locator('#view-documentation');
    await page.getByRole('tab',{name:'Documentation',exact:true}).click();
    assert.match(page.url(), /view=documentation/);
    await page.reload();
    await documentation.waitFor({state:'visible'});
    assert.equal(await page.locator('[data-view=documentation]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('.filter-panel, .metrics').evaluateAll(nodes=>nodes.every(node=>node.hidden)),true);
    assert.equal(await documentation.getByRole('article').count(),4);
    assert.equal(await documentation.locator('#reference-audit-summary, #download-reference-audit').count(),0,'Reference audit is no longer visible on the Documentation tab');
    const coverImages= documentation.locator('img.document-cover-image');
    assert.equal(await coverImages.count(),9,'Every listed publication edition has a cover preview');
    assert.ok(await coverImages.evaluateAll(async imgs=>{await Promise.all(imgs.map(img=>img.decode().catch(()=>null)));return imgs.every(img=>img.complete&&img.naturalWidth>0&&img.naturalHeight>0&&img.closest('a')?.href.endsWith('.pdf'))}),'Document covers load and open the associated PDF');
    assert.equal(await documentation.locator('a[href$=".pdf"]').count(),11);
    assert.equal(await documentation.locator('a[href*="10.3389/fbuil.2021.769686"], a[href*="s41467-026-69103-x"]').count(),2);
    const atlasReferenceCheck = await page.context().newPage();
    try {
      const projectURL = new URL(page.url());
      for (const [alias,canonical] of [['CH-015','CH-012'],['CH-081','CH-070'],['CH-214','CH-259'],['CH-351','CH-368'],['CH-375','CH-375']]) {
        projectURL.search='?project='+alias;
        await atlasReferenceCheck.goto(projectURL.href,{waitUntil:'domcontentloaded'});
        await atlasReferenceCheck.locator('#profile h1').waitFor({state:'visible'});
        const label=atlasReferenceCheck.locator('#profile .eyebrow');
        assert.equal(await label.textContent(),'Atlas ID '+numberFor.get(canonical));
        projectURL.search='?project='+numberFor.get(canonical);
        await atlasReferenceCheck.goto(projectURL.href,{waitUntil:'domcontentloaded'});
        assert.equal(await label.textContent(),'Atlas ID '+numberFor.get(canonical));
        await metric(atlasReferenceCheck,'#total-count',expectedCount);
      }
      projectURL.search = '?project=CH-068';
      await atlasReferenceCheck.goto(projectURL.href, {waitUntil:'domcontentloaded'});
      const block = atlasReferenceCheck.locator('#profile .project-documentation');
      await block.getByRole('link',{name:'Original webpage',exact:true}).first().waitFor();
      const casePaper = block.locator('a[href$="bruehwiler-2019-monitoring-uhpfrc.pdf#page=14"]');
      assert.equal(await casePaper.innerText(), 'PDF documentation');
      await block.locator('summary').click();
      assert(await block.locator('details[open] .ref-list li').count() > 0);
    } finally {
      await atlasReferenceCheck.close();
    }
    const atlasViewport = page.viewportSize();
    for (const [width, columns] of [[1280,2],[390,1]]) {
      await page.setViewportSize({width,height:atlasViewport.height});
      assert.equal(await documentation.locator('.documentation-grid').evaluate(node=>getComputedStyle(node).gridTemplateColumns.split(' ').length),columns);
      assert.equal(await documentation.evaluate(node=>node.scrollWidth<=node.clientWidth),true);
    }
    await page.setViewportSize(atlasViewport);
    await page.goBack();
    await methodView.waitFor({state:'visible'});
    assert.equal(await page.locator('#tab-methodology').getAttribute('aria-selected'),'true');
    await page.goBack();
    await guide.waitFor({state:'visible'});
    assert.equal(await documentation.isVisible(),false);
    assert.equal(await page.locator('#tab-uhpfrc').getAttribute('aria-selected'),'true');
    await page.goBack();
    await page.locator('#view-lca').waitFor({state:'visible'});
    assert.equal(await documentation.isVisible(),false);
    assert.equal(await page.locator(excelControls).count(),0,'LCA must not expose the workbook');
    await page.locator('[data-view=statistics]').click();
    assert.equal(await page.locator('.filter-panel').isVisible(),true);
    // The heatmap uses separate functions so each cell opens an exact register filter.
    await page.locator('#reset').click();
    assert.equal(await page.locator('#atlas-heat tbody tr').count(),6);
    await metric(page,'#atlas-heat tfoot td:last-child',expectedCount);
    await page.locator('#heat-mode').selectOption('volume');
    assert.equal(await page.locator('#atlas-heat tfoot td:last-child').innerText(),await page.evaluate(()=>fmt(sumVolume(records))));
    await page.locator('#heat-mode').selectOption('share');
    assert.equal(await page.locator('#atlas-heat tfoot td:last-child').innerText(),'100%');
    await page.locator('#heat-mode').selectOption('count');
    await page.locator('#canton').selectOption('VD');
    const heatRoad=await page.evaluate(()=>records.filter(p=>p.canton==='VD'&&p.type==='road'&&p.intervention==='both').length);
    assert.ok(heatRoad>0);
    await metric(page,'[data-cell="road-both"]',heatRoad);
    await page.locator('[data-cell="road-both"]').click();
    assert.equal(await page.locator('#view-list').isVisible(),true);
    assert.equal(await page.locator('#canton').inputValue(),'VD');
    assert.equal(await page.locator('#intervention').inputValue(),'both');
    await metric(page,'#total-count',heatRoad);
    await page.locator('#project-table .pick-project').first().click();
    await page.locator('#reset').click();
    await page.locator('#tray-open').click();
    assert.equal(await page.locator('#compare-table .compare-project').count(),1);
    await page.locator('#compare-clear').click();
    await page.locator('#compare-example').click();
    await page.locator('#compare-query').fill('#'+numberFor.get('CH-010'));
    await page.locator('#compare-add').click();
    assert.equal(await page.locator('#compare-add').isDisabled(),true);
    await page.reload();
    await page.locator('#compare-table .compare-project').first().waitFor({state:'visible'});
    assert.equal(await page.locator('#compare-table .compare-project').count(),4);
    assert.equal(await page.locator('#compare-table .photo').count(),4);
    assert.match(await page.locator('#compare-table').innerText(),/Pont sur la Morge/);
    await page.locator('#compare-table .compare-tools button').first().click();
    assert.equal(await page.locator('#compare-table .compare-project').count(),3);
    await page.locator('#compare-clear').click();
    await page.locator('#tab-benchmark').click();
    assert.equal(await page.locator('#bench-volume').count(),0);
    assert.equal(await page.locator('#bench-range').count(),0);
    assert.equal(await page.locator('#bench-role option[value=strengthening]').textContent(),'Strengthening');
    assert.equal(await page.locator('#bench-role option[value=""]').count(),0);
    assert.deepEqual(await page.evaluate(()=>[49.99,50,200,200.01,null].map(bridgeBand)),['Short','Medium','Medium','Large',null]);
    const benchmarkIds=()=>page.locator('#bench-rows [data-pick]').evaluateAll(buttons=>buttons.map(b=>+b.dataset.pick).sort());
    const matches450=await page.evaluate(()=>records.filter(p=>{
      const g=atlasBridgeGeometry(p.id);
      return p.type==='road'&&['strengthening','both'].includes(p.intervention)&&g?.length>=50&&g.length<=200&&g.area>=315&&g.area<=585;
    }).map(p=>p.atlasId).sort());
    assert.ok(matches450.length>=3);
    assert.deepEqual(await benchmarkIds(),matches450);
    await page.locator('#bench-length').fill('0');
    assert.equal(await page.locator('#bench-results').isVisible(),false);
    await page.locator('#bench-length').fill('1000');
    assert.match(await page.locator('#bench-status').innerText(),/Large.*full length group/);
    const largeIds=await page.evaluate(()=>records.filter(p=>p.type==='road'&&['strengthening','both'].includes(p.intervention)&&
      atlasBridgeGeometry(p.id)?.length>200).map(p=>p.atlasId).sort());
    assert.ok(largeIds.length>0);
    assert.deepEqual(await benchmarkIds(),largeIds);
    await page.locator('#bench-technique').selectOption('Deck waterproofing');
    const waterproofed=await page.evaluate(()=>records.filter(p=>p.type==='road'&&['strengthening','both'].includes(p.intervention)&&
      atlasBridgeGeometry(p.id)?.length>200&&p.details.application.includes('Deck waterproofing')).map(p=>p.atlasId).sort());
    assert.ok(waterproofed.length>0);
    assert.deepEqual(await benchmarkIds(),waterproofed);
    await page.locator('#bench-width').fill('');
    assert.equal(await page.locator('#bench-difference').isVisible(),false);
    await page.reload();
    await page.locator('#bench-technique').waitFor({state:'visible'});
    assert.equal(await page.locator('#bench-technique').inputValue(),'Deck waterproofing');
    assert.deepEqual(await benchmarkIds(),waterproofed);
    await page.locator('#bench-reset').click();
    assert.equal(await page.locator('#bench-technique').inputValue(),'');
    assert.deepEqual(await benchmarkIds(),matches450);
    await page.locator('#bench-rows [data-pick]').first().click();
    await page.locator('#tray-open').click();
    assert.equal(await page.locator('#compare-table .compare-project').count(),1);
    await page.locator('#compare-clear').click();
    await page.locator('#compare-example').click();
    await page.setViewportSize({width:390,height:844});
    await checkAtlasOrder();
    for(const view of ['compare','benchmark','statistics']){
      await page.locator('#tab-'+view).click();
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),view+' fits mobile viewport');
    }
    await page.setViewportSize(atlasViewport);
    await page.locator('#tab-compare').click();
    await page.locator('#compare-clear').click();
    await page.locator('#tab-compare').press('ArrowLeft');
    assert.equal(await page.locator('#tab-lca').getAttribute('aria-selected'),'true');
    await page.locator('#tab-lca').press('ArrowRight');
    assert.equal(await page.locator('#tab-compare').getAttribute('aria-selected'),'true');
    await page.locator('[data-view=lca]').click();
    return '#lca-new-designs';
  }],
  ['uhpfrc-network','/assets/tools/uhpfrc-assessment.html',async page => {
    await page.locator('#period-heading').waitFor({state:'visible',timeout:45000});
    await page.getByRole('button',{name:'View results',exact:true}).click();
    await page.locator('#swiss-summary-heading').waitFor({state:'visible'});
    const summary = await page.locator('.scenario-card').first().innerText();
    assert.match(summary,/7\.72/); assert.match(summary,/14\.86/);
    await chart(page,'.recharts-surface');
    await page.getByRole('button',{name:'Parameters',exact:true}).click();
    await page.getByRole('checkbox',{name:'Use Swiss motorway network defaults',exact:true}).uncheck();
    await page.getByRole('spinbutton',{name:'Total bridges in network',exact:true}).fill('10');
    await page.getByRole('button',{name:'View results',exact:true}).click();
    const counts=await page.locator('.scenario-card').evaluateAll(cards=>cards.map(card=>card.querySelector('.metric-value').textContent));
    assert.deepEqual(counts.map(numeric),[10,8,2]);
    await page.getByRole('button',{name:'Restore paper defaults',exact:true}).click();
    assert.match(await page.locator('.scenario-card').first().innerText(),/7\.72/);
    return '#swiss-summary-heading';
  }]
];
async function main() {
  assert.ok(fs.existsSync(path.join(site,'index.html')), 'Build the Jekyll site first');
  fs.mkdirSync(artifacts,{recursive:true});
  const server = http.createServer(serve);
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({headless:true});
  // Verify that rights-gated figures are neither deployed nor surfaced as image URLs.
  const imageRights=require('../_data/image_rights.json');
  for(const asset of Object.keys(imageRights.blocked_assets)){
    if(asset.startsWith('/'))assert.ok(!fs.existsSync(path.join(site,asset.slice(1))),'uncleared standalone image not deployed: '+asset);
  }
  for(const asset of Object.keys(imageRights.supplied_publication_figures || {})){
    assert.ok(fs.existsSync(path.join(site,asset.slice(1))),'author-supplied publication figure deployed: '+asset);
  }
  const report = { pages:[], apps:[], sitemap:[], failures:[] };
  async function check(name, route, test, group) {
    const context = await browser.newContext({viewport:{width:1440,height:900}, acceptDownloads:true});
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    const entry = { name, route, localHttpErrors:[], scriptErrors:[], brokenLinks:[], mobileOverflow:null, passed:false };
    group.push(entry);
    page.on('response',res => {
      if (res.url().startsWith(origin+'/') && res.status() >= 400) entry.localHttpErrors.push({url:res.url().slice(origin.length),status:res.status()});
    });
    page.on('pageerror',error => entry.scriptErrors.push(error.message));
    try {
      const response = await page.goto(origin+route,{waitUntil:'domcontentloaded',timeout:45000});
      assert.ok(response?.ok(), route + ' did not load: ' + response?.status());
      await page.locator('h1').first().waitFor({state:'visible',timeout:45000});
      let result;
      if (test) result = await test(page);
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      // A fixed or wrapped navbar must not obscure a page heading.
      entry.headerOverlap = await page.evaluate(()=>{
        const header=document.querySelector('#navbar'); const h1=document.querySelector('h1');
        if(!header||!h1) return 0;
        const nav=header.getBoundingClientRect(), title=h1.getBoundingClientRect();
        return Math.max(0,Math.min(nav.bottom,title.bottom)-Math.max(nav.top,title.top));
      });
      assert.ok(entry.headerOverlap<=1,'site navigation obscures the page heading');
      await page.screenshot({path:path.join(artifacts,name+'-desktop.png'),animations:'disabled',timeout:20000});
      if (result) {
        await page.locator(result).evaluate(element=>element.scrollIntoView({block:'start',behavior:'instant'}));
        await page.screenshot({path:path.join(artifacts,name+'-results.png'),animations:'disabled',timeout:20000});
      }
      /* Audit rendered local links, ignoring external sites and same-page fragment
         links (dynamic sections may be populated after interaction). */
      const links = await page.locator('a[href]').evaluateAll(anchors => [...new Set(anchors.map(a=>typeof a.href==='string'?a.href:new URL(a.getAttribute('href'),a.baseURI).href))]);
      for (const href of links) {
        if (!href.startsWith(origin+'/')) continue;
        try { if (!localFile(href)) entry.brokenLinks.push(href.slice(origin.length)); }
        catch { entry.brokenLinks.push(href.slice(origin.length)); }
      }
      await page.setViewportSize({width:390,height:844});
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      await page.waitForTimeout(200);
      entry.mobileOverflow = await page.evaluate(()=>({
        viewport:document.documentElement.clientWidth,
        document:document.documentElement.scrollWidth,
        extra:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth)
      }));
      assert.ok(entry.mobileOverflow.extra<=1,'page must not scroll horizontally at 390 px');
      if(name==='monitoring-voi'||name==='reuse-carbon'){
        const table=name==='monitoring-voi'?'#comparison .compare-table':'.results-table';
        assert.ok(await page.locator(table).evaluate(el=>el.scrollWidth<=el.parentElement.clientWidth+1),'comparison table should fit the mobile viewport');
      }
      await page.screenshot({path:path.join(artifacts,name+'-mobile.png'),animations:'disabled',timeout:20000});
      if (result) {
        await page.locator(result).evaluate(element=>element.scrollIntoView({block:'start',behavior:'instant'}));
        await page.screenshot({path:path.join(artifacts,name+'-mobile-results.png'),animations:'disabled',timeout:20000});
      }
      if (group === report.apps) {
        const resources = page.locator('nav.applet-tabs a').filter({hasText:/Code\s*&\s*Papers/i});
        assert.equal(await resources.count(),1,'one Code & Papers tab expected');
        const href = await resources.getAttribute('href');
        const resourceUrl = new URL(href,page.url());
        assert.ok(localFile(resourceUrl.href),'Code & Papers must resolve');
        assert.ok((await page.goto(resourceUrl.href,{waitUntil:'domcontentloaded'}))?.ok(),'resource tab loads');
        assert.ok(await page.locator('h1').count(),'resource page has a heading');
        assert.deepEqual(entry.scriptErrors,[],'uncaught app script errors');
      }
      // All rendered missing local links are actionable; request errors and page
      // script errors on informational pages are recorded for review (those
      // pages can use optional third-party integrations).
      assert.deepEqual(entry.brokenLinks,[],'rendered local links must resolve');
      entry.passed = true;
    } catch (error) {
      entry.error = String(error.stack || error);
      report.failures.push(name + ': ' + error.message);
      await page.screenshot({path:path.join(artifacts,name+'-failure.png'),timeout:10000}).catch(()=>{});
    } finally {
      console.log((entry.passed?'PASS ':'FAIL ') + name + ' | mobile overflow: '+(entry.mobileOverflow?.extra??'unmeasured')+'px | broken local links: '+entry.brokenLinks.length+' | script errors: '+entry.scriptErrors.length);
      await context.close();
    }
  }
  try {
    const sitemap = path.join(site,'sitemap.xml');
    if (fs.existsSync(sitemap)) {
      const locations = [...fs.readFileSync(sitemap,'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1].replace(/&amp;/g,'&'));
      for (const url of locations) {
        if (!url.startsWith('https://sustainable-concrete-structures.github.io/')) continue;
        const found = !!localFile(url); report.sitemap.push({url,found});
        if (new URL(url).pathname.startsWith('/papers/')) {
          for (const segment of ['applet/','code-and-papers/']) {
            const related=new URL(segment,url).href;
            if (!localFile(related)) report.failures.push('Generated paper view missing: '+related);
          }
        }
        if (!found) report.failures.push('Sitemap route missing: '+url);
      }
      console.log('Sitemap local routes checked: '+report.sitemap.length);
    }
    for (const [name,route,test] of pages) await check(name,route,test,report.pages);
    for (const [name,route,test] of apps) await check(name,route,test,report.apps);
  } finally {
    fs.writeFileSync(path.join(artifacts,'report.json'),JSON.stringify(report,null,2)+'\n');
    await browser.close(); await new Promise(resolve=>server.close(resolve));
  }
  if (report.failures.length) {
    console.error(report.failures.join('\n')); process.exitCode=1;
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});

