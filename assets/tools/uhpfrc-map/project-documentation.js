function atlasExternalRef(url, label) { return external(url, atlasReferenceLinkLabel(url, label)); }
/* Link availability is kept separate from document identity and original citation. */
function atlasReferenceIssue(url) {
  if (!url || !ATLAS_DOCUMENTATION.linkAudit?.issues) return null;
  try {
    const parsed = new URL(url, location.href);
    parsed.hash = '';
    return ATLAS_DOCUMENTATION.linkAudit.issues[parsed.href] || null;
  } catch { return null; }
}
function atlasDOIRestricted(url) {
  const issue = atlasReferenceIssue(url);
  return /^https?:\/\/(?:dx\.)?doi\.org\//i.test(url || '') && issue?.status === 'unavailable' && [403,429].includes(issue.http);
}
function atlasReferenceLinkLabel(url, label) {
  if (atlasDOIRestricted(url)) return label;
  const issue = atlasReferenceIssue(url);
  if (!issue) return label;
  const suffix = issue.status === 'broken' ? 'broken link' :
    issue.status === 'not-pdf' ? 'PDF not returned' :
    issue.status === 'soft-404' || issue.status === 'redirect-home' ? 'destination unverified' : 'access unverified';
  return label + ' · ' + suffix + (issue.http ? ' (HTTP ' + issue.http + ')' : '');
}
function atlasDocumentHasWorkingLink(doc) {
  return !!doc && !atlasReferenceIssue(doc.local || doc.pdf);
}
function atlasIssueDescription(issue) {
  if (!issue) return 'Accessible at last check';
  if (issue.status === 'broken') return 'Confirmed broken link (HTTP ' + issue.http + ')';
  if (issue.status === 'not-pdf') return 'Expected PDF not returned' + (issue.http ? ' (HTTP ' + issue.http + ')' : '');
  return 'Access unverified' + (issue.http ? ' (HTTP ' + issue.http + ')' : '') + (issue.note ? ' · ' + issue.note : '');
}

/* Project-specific references reviewed against a physical PDF page. */
function atlasPDFPage(url, page) {
  return url.split('#')[0] + '#page=' + page;
}

function appendAtlasDocumentation(project, section) {
  const catalog = ATLAS_DOCUMENTATION;
  const entry = catalog.projects[project.id];
  const panel = el('div', 'project-documentation');
  panel.append(el('h4', 'research-reference-heading', 'PDF documentation'));
  section.append(panel);
  if (!entry) {
    panel.append(el('p', 'quality-note', 'Documentation review pending.'));
    return;
  }
  if (!entry.documents.length) {
    panel.append(el('p', 'muted', 'No project-specific PDF verified.'));
  } else {
    const list = el('ul', 'ref-list');
    for (const match of [...entry.documents].sort((a,b) => Number(!atlasDocumentHasWorkingLink(catalog.documents[a.doc])) - Number(!atlasDocumentHasWorkingLink(catalog.documents[b.doc])))) {
      const doc = catalog.documents[match.doc];
      const row = el('li', '');
      const source = match.web || doc.web;
      const title = el('strong', '', doc.title);
      row.append(title, el('small', '', doc.creator + ' · ' + (doc.year || 'Publication year not stated')));
      if (source) row.append(atlasExternalRef(source, 'Original webpage'), document.createTextNode(' · '));
      row.append(atlasExternalRef(atlasPDFPage(doc.local || doc.pdf, match.page), 'PDF documentation'));
      if (doc.local) {
        row.append(document.createTextNode(' · '), atlasExternalRef(atlasPDFPage(doc.pdf, match.page), 'Publisher PDF'));
      }
      row.append(el('small', '', 'PDF p. ' + match.page + ' · ' + match.evidence));
      if (doc.local) row.append(atlasExternalRef(doc.rightsSource, 'Archive terms · ' + doc.rights));
      const issue = atlasReferenceIssue(doc.local || doc.pdf);
      if (issue) row.append(el('small', 'quality-note', atlasIssueDescription(issue)));
      for (const alternative of doc.alternates || []) {
        row.append(document.createTextNode(' · '), atlasExternalRef(alternative.url, alternative.label));
      }
      list.append(row);
    }
    panel.append(list);
  }
  if (!entry.sources.length) {
    panel.append(el('small', '', 'The inventory supplies no public source URL for this record.'));
    return;
  }
  const sources = entry.sources.map(i => catalog.sources[i]);
  const broken = sources.filter(s => s.status === 'broken').length;
  const unavailable = sources.filter(s => s.status === 'unavailable' && !atlasDOIRestricted(s.url)).length;
  const unmatched = entry.sources.filter(i => !entry.documents.some(m => m.sources.includes(i))).length;
  const details = el('details', 'reference-review');
  const summary = ['Original sources (' + sources.length + ')'];
  if (broken) summary.push(broken + ' broken');
  if (unavailable) summary.push(unavailable + ' access unverified');
  if (unmatched) summary.push(unmatched + ' without a verified PDF match');
  details.append(el('summary', '', summary.join(' · ')));
  const list = el('ul', 'ref-list');
  entry.sources.forEach((index, pos) => {
    const source = sources[pos];
    const row = el('li', '');
    const label = source.citation ? 'Publisher DOI' : source.format === 'pdf' ? 'Original PDF' : 'Original webpage';
    const citation = project.details.references.find(ref => ref.url === source.url || ref.pdf === source.url);
    row.append(atlasExternalRef(source.url, label + ' · ' + (source.citation?.title || citation?.label || new URL(source.url, location.href).hostname)));
    if (source.citation) {
      row.append(el('small', '', [source.citation.creator, source.citation.year || 'Publication year not stated'].filter(Boolean).join(' · ')));
    }
    const status = atlasDOIRestricted(source.url) ? 'DOI identifier · publisher access may require a subscription' : atlasReferenceIssue(source.url) ? atlasIssueDescription(atlasReferenceIssue(source.url)) :
      source.status === 'broken' ? 'Broken link (HTTP ' + source.http + ')' :
      source.status === 'unavailable' ? 'Access unverified' + (source.http ? ' (HTTP ' + source.http + ')' : '') : 'Accessible';
    if (source.replacement) row.append(document.createTextNode(' · '), atlasExternalRef(source.replacement.url, source.replacement.label));
    const linked = entry.documents.filter(m => m.sources.includes(index));
    row.append(el('small', '', status + ' · ' + (linked.length ? linked.map(m => catalog.documents[m.doc].title).join(' / ') : 'No project-specific PDF verified for this source')));
    list.append(row);
  });
  details.append(list);
  panel.append(details);
}

function showAtlasReferenceAudit() {
  const catalog = ATLAS_DOCUMENTATION;
  const reviewed = Object.values(catalog.projects);
  const covered = reviewed.filter(p => p.documents.length).length;
  const summary = document.getElementById('reference-audit-summary');
  const working = reviewed.filter(p => p.documents.some(m => atlasDocumentHasWorkingLink(catalog.documents[m.doc]))).length;
  const audit = catalog.linkAudit;
  summary.textContent = covered + ' of ' + reviewed.length + ' projects have a verified PDF match. ' +
    (reviewed.length - covered) + ' have no verified PDF. ' + (audit ? working + ' projects have a PDF link confirmed accessible at the last check. Reference audit: ' + audit.checked + ' · ' + audit.total + ' distinct URLs checked · ' + (audit.counts.ok || 0) + ' accessible · ' + (audit.counts.broken || 0) + ' broken · ' + (audit.counts['not-pdf'] || 0) + ' not returning a PDF · ' + (audit.counts.unavailable || 0) + ' access unverified. ' : '');
  document.getElementById('download-reference-audit').onclick = () => {
    const rows = [['Project ID', 'Project', 'Reviewed', 'Record', 'Original URL', 'Link status', 'HTTP',
      'Document', 'Author or organization', 'Publication year', 'Publisher PDF', 'Atlas copy', 'PDF page', 'Evidence', 'Alternate reference']];
    for (const project of PROJECTS) {
      const entry = catalog.projects[project.id];
      const first = [project.id, project.name, entry.reviewed];
      if (!entry.documents.length) rows.push([...first, 'No verified PDF']);
      if (!entry.sources.length) rows.push([...first, 'No original public URL']);
      for (const id of entry.sources) {
        const source = catalog.sources[id];
        const linked = entry.documents.filter(m => m.sources.includes(id));
        rows.push([...first, linked.length ? 'Original reference' : 'Original reference without verified PDF',
          source.url, source.status, source.http || '', linked.map(m => catalog.documents[m.doc].title).join(' | '), '', '', '', '', '', source.statusNote || '', source.replacement?.url || '']);
      }
      for (const match of entry.documents) {
        const doc = catalog.documents[match.doc];
        const issue = atlasReferenceIssue(doc.local || doc.pdf);
        rows.push([...first, 'Verified PDF match', match.web || doc.web || doc.pdf, issue?.status || 'ok', issue?.http || '', doc.title,
          doc.creator, doc.year || '', doc.pdf, doc.local ? new URL(doc.local, location.href).href : '',
          match.page, match.evidence, (doc.alternates || []).map(a => a.url).join(' | ')]);
      }
    }
    downloadCSV('swiss-uhpfrc-atlas-reference-audit.csv', rows);
  };
}
