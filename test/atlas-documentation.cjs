/* Check the same project data and live enrichments used by the Atlas. */
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function verifyAtlasDocumentation(siteRoot) {
  const root = path.join(siteRoot, 'assets/tools/uhpfrc-map');
  const read = file => fs.readFileSync(path.join(root, file), 'utf8');
  const context = vm.createContext({});
  const tags = read('index.html').matchAll(/<script[^>]+src="([^"?]+\.js)(?:\?[^"]*)?"/g);
  for (const [, file] of tags) {
    if (/^https?:/.test(file) || ['app.js', 'atlas-excel.js', 'project-documentation.js'].includes(file)) continue;
    vm.runInContext(read(file), context, {filename: file});
  }
  const catalog = vm.runInContext('ATLAS_DOCUMENTATION', context);
  const projects = vm.runInContext('PROJECTS.map(p => ({...p, details: ATLAS_DETAILS[p.id], history: atlasStructureHistory({...p, details: ATLAS_DETAILS[p.id]}), geometry: atlasBridgeGeometry(p.id), savings: ATLAS_SAVINGS_AREAS[p.id]}))', context);
  const publisherURL = value => typeof value === 'string' && /^https?:\/\//.test(value);
  function sourceURLs(p) {
    const urls = new Set();
    function add(value) {
      if (publisherURL(value) || typeof value === 'string' && value.startsWith('/case-studies/')) urls.add(value);
    }
    for (const ref of p.details.references) { add(ref.url); add(ref.pdf); }
    for (const [, url] of p.history.sources) add(url);
    add(p.geometry?.url);
    add(p.savings?.url);
    add(p.interventionReference);
    for (const photo of p.details.photos) add(photo.source);
    return [...urls].sort();
  }
  assert.deepEqual(Object.keys(catalog.projects).sort(), Array.from(projects, p => p.id).sort(), 'Review documentation for every added or removed Atlas record');
  const fileDigests = new Map();
  function verifyFile(file, digest) {
    const qualified = path.resolve(siteRoot, file.replace(/^\//, ''));
    assert(qualified.startsWith(path.resolve(siteRoot, 'assets') + path.sep), 'Invalid archive path');
    assert(!fileDigests.has(digest) || fileDigests.get(digest) === qualified, 'Reuse one stored PDF for the same document');
    fileDigests.set(digest, qualified);
    const bytes = fs.readFileSync(qualified);
    assert.equal(bytes.toString('ascii', 0, 5), '%PDF-', qualified);
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), digest, qualified);
  }
  const manifest = JSON.parse(read('documentation/archive.json'));
  for (const [slug, value] of Object.entries(manifest)) {
    assert(value.rights && publisherURL(value.rightsSource) && value.sources.length, slug + ': redistribution evidence required');
    verifyFile('assets/tools/uhpfrc-map/documentation/files/' + slug + '.pdf', value.sha256);
  }
  for (const source of catalog.sources) {
    assert(['ok', 'unavailable', 'broken'].includes(source.status), source.url);
    if (source.status === 'broken') assert([404, 410].includes(source.http), source.url + ': distinguish unavailable from broken');
  }
  const used = new Set();
  for (const p of projects) {
    const entry = catalog.projects[p.id];
    const expected = sourceURLs(p);
    const actual = Array.from(entry.sources, i => catalog.sources[i].url).sort();
    assert.deepEqual(actual, expected, p.id + ': review new or changed source links in documentation/catalog.js');
    assert(/^\d{4}-\d{2}-\d{2}$/.test(entry.reviewed), p.id + ': missing review date');
    const chosen = new Set();
    for (const match of entry.documents) {
      const doc = catalog.documents[match.doc];
      assert(doc && !chosen.has(match.doc), p.id + ': invalid or duplicate PDF');
      chosen.add(match.doc); used.add(match.doc);
      assert(Number.isInteger(match.page) && match.page >= 1 && match.page <= doc.pages && match.evidence?.trim(), p.id + ': identify supporting page and passage');
      if (match.web) assert(publisherURL(match.web), p.id);
      assert(match.sources.every(i => entry.sources.includes(i)), p.id + ': unexpected original reference');
    }
  }
  assert.equal(used.size, Object.keys(catalog.documents).length, 'Unreferenced document');
  for (const [id, doc] of Object.entries(catalog.documents)) {
    assert(doc.title && doc.creator && publisherURL(doc.pdf) && (Object.hasOwn(doc, 'year') && (doc.year === null || Number.isInteger(doc.year))), id + ': incomplete citation');
    if (doc.sha256) {
      assert(/^[a-f0-9]{64}$/.test(doc.sha256) && doc.sha256.startsWith(id), id + ': document identity');
    } else {
      assert(!doc.local && id.startsWith('publisher-') && doc.verification === 'publisher PDF viewed', id + ': external-only document evidence');
    }
    if (doc.web) assert(publisherURL(doc.web), id);
    if (doc.local) {
      assert(doc.rights && publisherURL(doc.rightsSource), id + ': missing redistribution terms');
      if (doc.local.startsWith('documentation/files/')) {
        const slug = path.basename(doc.local, '.pdf');
        assert.equal(manifest[slug]?.sha256, doc.sha256, id + ': archive manifest mismatch');
      } else {
        assert(doc.local.startsWith('/assets/papers/open-access/'), id);
        verifyFile(doc.local, doc.sha256);
      }
    }
  }
}
module.exports = verifyAtlasDocumentation;
if (require.main === module) {
  verifyAtlasDocumentation(path.resolve(process.argv[2] || path.join(__dirname, '..')));
  console.log('Atlas source coverage, project matches and archived PDFs verified.');
}
