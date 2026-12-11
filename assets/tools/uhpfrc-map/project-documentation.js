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
    for (const match of entry.documents) {
      const doc = catalog.documents[match.doc];
      const row = el('li', '');
      const source = match.web || doc.web;
      const title = el('strong', '', doc.title);
      row.append(title, el('small', '', doc.creator + ' · ' + (doc.year || 'Publication year not stated')));
      if (source) row.append(external(source, 'Original webpage'), document.createTextNode(' · '));
      row.append(external(atlasPDFPage(doc.local || doc.pdf, match.page), 'PDF documentation'));
      if (doc.local) {
        row.append(document.createTextNode(' · '), external(atlasPDFPage(doc.pdf, match.page), 'Publisher PDF'));
      }
      row.append(el('small', '', 'PDF p. ' + match.page + ' · ' + match.evidence));
      if (doc.local) row.append(external(doc.rightsSource, 'Archive terms · ' + doc.rights));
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
  const unavailable = sources.filter(s => s.status === 'unavailable').length;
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
    row.append(external(source.url, label + ' · ' + (source.citation?.title || citation?.label || new URL(source.url, location.href).hostname)));
    if (source.citation) {
      row.append(el('small', '', [source.citation.creator, source.citation.year || 'Publication year not stated'].filter(Boolean).join(' · ')));
    }
    const status = source.status === 'broken' ? 'Broken link (HTTP ' + source.http + ')' :
      source.status === 'unavailable' ? 'Access unverified' + (source.http ? ' (HTTP ' + source.http + ')' : '') : 'Accessible';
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
  summary.textContent = covered + ' of ' + reviewed.length + ' projects have a verified PDF. ' +
    (reviewed.length - covered) + ' have no verified PDF.';
  document.getElementById('download-reference-audit').onclick = () => {
    const rows = [['Project ID', 'Project', 'Reviewed', 'Record', 'Original URL', 'Link status', 'HTTP',
      'Document', 'Author or organization', 'Publication year', 'Publisher PDF', 'Atlas copy', 'PDF page', 'Evidence']];
    for (const project of PROJECTS) {
      const entry = catalog.projects[project.id];
      const first = [project.id, project.name, entry.reviewed];
      if (!entry.documents.length) rows.push([...first, 'No verified PDF']);
      if (!entry.sources.length) rows.push([...first, 'No original public URL']);
      for (const id of entry.sources) {
        const source = catalog.sources[id];
        const linked = entry.documents.filter(m => m.sources.includes(id));
        rows.push([...first, linked.length ? 'Original reference' : 'Original reference without verified PDF',
          source.url, source.status, source.http || '', linked.map(m => catalog.documents[m.doc].title).join(' | ')]);
      }
      for (const match of entry.documents) {
        const doc = catalog.documents[match.doc];
        rows.push([...first, 'Verified PDF', match.web || doc.web || doc.pdf, '', '', doc.title,
          doc.creator, doc.year || '', doc.pdf, doc.local ? new URL(doc.local, location.href).href : '',
          match.page, match.evidence]);
      }
    }
    downloadCSV('swiss-uhpfrc-atlas-reference-audit.csv', rows);
  };
}
