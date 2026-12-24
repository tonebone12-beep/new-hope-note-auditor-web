'use strict';

(() => {
  const form = document.getElementById('batch-form');
  const input = document.getElementById('batch-file');
  const runButton = document.getElementById('batch-run');
  const status = document.getElementById('batch-status');
  const result = document.getElementById('batch-result');
  const memo = document.getElementById('batch-memo');
  const memoView = document.getElementById('batch-memo-view');

  function noteIdentity(line) {
    const match = /^(Note (?:ID|number|#)|Report ID|Record ID|Member Name|Member)(?:\s*:\s*|\t+)(\S.*)$/i.exec(line);
    if (!match) return null;
    const member = /^member/i.test(match[1]);
    if (member && match[2].split(/\s+/).length > 6) return null;
    return { key: member ? 'member' : 'id', value: match[2].trim() };
  }

  function headingKey(line) {
    return headings.find(([, pattern]) => pattern.test(line))?.[0];
  }

  function serviceKey(line) {
    const key = headingKey(line);
    return key === 'respite' || key === 'skills' || key === 'general' ? key : '';
  }

  function generalNoteType(line) {
    if (/^(?:Behavior(?:al)? Coach(?:ing)?)(?: Progress)? Notes?\b/i.test(line)) return 'Behavior Coaching';
    if (/^(?:Mentor(?:ing|ship)?)(?: Progress)? Notes?\b/i.test(line)) return 'Mentoring';
    return '';
  }

  const noteHeaderFields = ['member', 'serviceDate', 'shiftTime', 'shiftStart', 'shiftEnd', 'respiteTime', 'skillTime',
    'shiftDuration', 'respiteDuration', 'skillDuration', 'staffName', 'signature', 'signedDate', 'signedTime', 'approvalDate', 'approvalReviewer', 'goals', 'progress'];

  function textRows(fragments) {
    const rows = [];
    for (const fragment of [...fragments].sort((a, b) => b.y - a.y || a.x - b.x)) {
      const last = rows.at(-1);
      if (!last || Math.abs(last.y - fragment.y) > 3) rows.push({ y: fragment.y, fragments: [fragment] });
      else last.fragments.push(fragment);
    }
    return rows.map(row => {
      row.fragments.sort((a, b) => a.x - b.x);
      const text = row.fragments.map((fragment, index, items) => {
        if (!index) return fragment.text;
        const before = items[index - 1];
        const gap = fragment.x - before.x - before.width;
        return (gap > Math.max(12, fragment.size * 1.2) ? '\t' : ' ') + fragment.text;
      }).join('');
      return { y: row.y, x: row.fragments[0].x, size: row.fragments[0].size, text };
    });
  }

  function borderedCells(operatorList, ops) {
    const cells = [];
    if (!operatorList) return cells;
    const horizontal = [];
    const vertical = [];
    const borders = [ops.stroke, ops.closeStroke, ops.fillStroke, ops.eoFillStroke, ops.closeFillStroke];
    let transform = new DOMMatrix();
    const saved = [];
    for (const [index, op] of operatorList.fnArray.entries()) {
      const args = operatorList.argsArray[index];
      if (op === ops.save) saved.push(transform);
      else if (op === ops.restore) transform = saved.pop() ?? new DOMMatrix();
      else if (op === ops.transform) transform = transform.multiply(new DOMMatrix(args));
      else if (op === ops.constructPath && borders.includes(args?.[0]) && !transform.b && !transform.c) {
        const path = args[1]?.[0];
        if (path?.length === 6 && path[0] === 0 && path[3] === 1) {
          const start = transform.transformPoint({ x: path[1], y: path[2] });
          const end = transform.transformPoint({ x: path[4], y: path[5] });
          if (Math.abs(start.y - end.y) <= 0.25 && Math.abs(start.x - end.x) > 1) {
            horizontal.push({ y: start.y, left: Math.min(start.x, end.x), right: Math.max(start.x, end.x) });
          } else if (Math.abs(start.x - end.x) <= 0.25 && Math.abs(start.y - end.y) > 1) {
            vertical.push({ x: start.x, bottom: Math.min(start.y, end.y), top: Math.max(start.y, end.y) });
          }
        }
        if (!path?.length || path.length % 13) continue;
        for (let offset = 0; offset < path.length; offset += 13) {
          const [move, x1, y1, first, x2, y2, second, x3, y3, third, x4, y4, close] = path.slice(offset, offset + 13);
          // PDF.js encodes an axis-aligned closed rectangle as four corner points.
          if (move !== 0 || first !== 1 || second !== 1 || third !== 1 || close !== 4 ||
              !((x1 === x4 && x2 === x3 && y1 === y2 && y3 === y4) ||
                (x1 === x2 && x3 === x4 && y1 === y4 && y2 === y3))) continue;
          const a = transform.transformPoint({ x: x1, y: y1 });
          const b = transform.transformPoint({ x: x3, y: y3 });
          const cell = { left: Math.min(a.x, b.x), right: Math.max(a.x, b.x), bottom: Math.min(a.y, b.y), top: Math.max(a.y, b.y) };
          if (cell.right - cell.left > 25 && cell.top - cell.bottom >= 10) cells.push(cell);
        }
      }
    }
    return [...cells, ...cellsFromEdges(horizontal, vertical)];
  }

  function cellsFromEdges(horizontal, vertical) {
    if (!horizontal.length || !vertical.length) return [];
    const tracked = [];
    for (const edge of horizontal.sort((a, b) => b.y - a.y || a.left - b.left)) {
      const row = tracked.at(-1);
      if (row && Math.abs(row.y - edge.y) <= 0.25 && edge.left <= row.right + 0.5 && edge.right >= row.left - 0.5) {
        row.left = Math.min(row.left, edge.left);
        row.right = Math.max(row.right, edge.right);
      } else tracked.push({ ...edge });
    }
    const cells = [];
    for (const [index, top] of tracked.entries()) {
      if (top.right - top.left <= 25) continue;
      const bottom = tracked.slice(index + 1).find(edge => top.y - edge.y >= 10 &&
        Math.abs(top.left - edge.left) <= 0.5 && Math.abs(top.right - edge.right) <= 0.5);
      const leftEnd = borderEnd(vertical, top.left, top.y);
      const rightEnd = borderEnd(vertical, top.right, top.y);
      if (bottom && Math.max(leftEnd, rightEnd) <= bottom.y + 0.5) {
        cells.push({ left: top.left, right: top.right, top: top.y, bottom: bottom.y });
      } else if (!bottom && Math.abs(leftEnd - rightEnd) <= 0.5 && top.y - leftEnd >= 10) {
        // Continued cells can have continuous side borders and no bottom rule on this page.
        cells.push({ left: top.left, right: top.right, top: top.y, bottom: Math.max(leftEnd, rightEnd) });
      }
    }
    return cells;
  }

  function borderEnd(edges, x, top) {
    const segments = edges.filter(edge => Math.abs(edge.x - x) <= 0.5 && edge.bottom < top)
      .sort((a, b) => b.top - a.top);
    let coveredTo = top;
    for (const segment of segments) {
      if (segment.top < coveredTo - 0.5) break;
      coveredTo = Math.min(coveredTo, segment.bottom);
    }
    return coveredTo;
  }

  function insideCell(fragment, cell) {
    return fragment.x >= cell.left - 1 && fragment.x < cell.right &&
      fragment.y > cell.bottom && fragment.y < cell.top;
  }

  function textFragments(textItems) {
    return textItems.filter(item => item.str?.trim() && item.transform)
      .map(item => ({ text: item.str.trim(), x: item.transform[4], y: item.transform[5], width: item.width, size: item.height }));
  }

  function pageFooter(fragments, view) {
    const [left, bottom, right, top] = view;
    const rightEdge = left + (right - left) / 3;
    const topEdge = bottom + Math.min(78, (top - bottom) * 0.12);
    const candidates = fragments.filter(fragment => fragment.x < rightEdge && fragment.y < topEdge);
    for (const row of textRows(candidates).reverse()) {
      const text = row.text.replace(/\s+/g, ' ').trim();
      const reference = /^(?:note(?:\s+(?:id|number|ref(?:erence)?|#))?|record(?:\s+id)?|report\s+id)\s*[:#]?\s*((?=[a-z0-9-]*\d)[a-z0-9]+(?:-[a-z0-9]+)*)$/i.exec(text);
      const counter = /^(Page\s+)?(\d{1,4})(?:\s*(?:of|\/)\s*(\d{1,4}))?$/i.exec(text);
      const bareReference = /^(?:#\s*)?(\d{5,})$/.exec(text);
      if (!reference && !counter && !bareReference) continue;
      const skip = new Set(candidates.filter(fragment => Math.abs(fragment.y - row.y) <= 3));
      if (reference || bareReference) return { kind: 'id', value: (reference ?? bareReference)[1], skip };
      if (counter[1] || counter[3]) {
        const index = Number(counter[2]);
        const total = Number(counter[3]) || 0;
        if (index < 1 || (total && index > total)) continue;
        return { kind: 'page', index, total, skip };
      }
      return { kind: 'number', value: counter[2], skip };
    }
    return null;
  }

  function skillNarrativeCell(timeCell, leftCell, adjacent, cells) {
    const nextLabel = cells.filter(cell => Math.abs(cell.left - leftCell.left) <= 3 &&
        Math.abs(cell.right - leftCell.right) <= 12 && cell.top <= leftCell.bottom + 3)
      .sort((a, b) => b.top - a.top)[0];
    const lowerBoundary = nextLabel?.top ?? -Infinity;
    return adjacent.find(cell => cell.top <= timeCell.bottom + 2 && cell.top >= timeCell.bottom - 12 &&
      cell.top > lowerBoundary + 2 && cell.bottom >= lowerBoundary - 3);
  }

  function pageLines(fragments, operatorList, ops) {
    const cells = borderedCells(operatorList, ops);
    const consumed = new Set();
    const fields = [];
    const labels = fragments.filter(fragment => serviceKey(fragment.text) || noteHeaderFields.includes(headingKey(fragment.text)));
    for (const code of labels.filter(fragment => /^(?:H2014|S515[01])$/i.test(fragment.text))) {
      if (labels.some(label => serviceKey(label.text) === serviceKey(code.text) &&
          !/^(?:H2014|S515[01])$/i.test(label.text) && code.x - label.x >= 96 && code.y >= label.y)) {
        consumed.add(code);
      }
    }
    for (const label of labels) {
      if (consumed.has(label)) continue;
      const skill = serviceKey(label.text) === 'skills';
      const headerField = noteHeaderFields.includes(headingKey(label.text));
      const left = cells.filter(cell => insideCell(label, cell) && label.x + label.width <= cell.right + 2)
        .sort((a, b) => a.right - a.left - (b.right - b.left))[0];
      if (!left) continue;
      const adjacent = cells.filter(cell => cell.left >= left.right - 2 && cell.left <= left.right + 12)
        .sort((a, b) => b.top - a.top || a.bottom - b.bottom);
      // A short value box can end above the baseline of its label in a taller left cell.
      let right = adjacent.find(cell => Math.abs(cell.top - left.top) <= 3) ??
        adjacent.find(cell => cell.top <= left.top + 3 && cell.top > left.bottom && cell.bottom < label.y + 2);
      if (!right) continue;
      let body = fragments.filter(fragment => !consumed.has(fragment) && insideCell(fragment, right));
      let rows = textRows(body);
      const isSkillDuration = row => ['shiftDuration', 'skillDuration'].includes(headingKey(row.text));
      const isSkillTiming = row => skillTimeRow(row.text) || isSkillDuration(row);
      const skillTimes = skill ? rows.filter(row => skillTimeRow(row.text)).map(row => row.text) : [];
      const skillDurations = skill ? rows.filter(isSkillDuration).map(row => row.text.replace(noteHeading(row.text)[1], '').replace(/^[:\s]+/, '')) : [];
      if (skill && rows.length && rows.every(isSkillTiming)) {
        for (const fragment of body) consumed.add(fragment);
        const narrative = skillNarrativeCell(right, left, adjacent, cells);
        if (narrative) {
          right = narrative;
          body = fragments.filter(fragment => !consumed.has(fragment) && insideCell(fragment, right));
          rows = textRows(body);
        }
      }
      consumed.add(label);
      for (const fragment of body) consumed.add(fragment);
      // Emit the labeled field ahead of its contents even when the label is vertically centered.
      const narrativeRows = skill ? rows.filter(row => !isSkillTiming(row)) : rows;
      const labelRow = { y: right.top + 0.1, x: label.x, text: label.text };
      if (headerField) {
        labelRow.text = label.text.replace(/:$/, '') + ': ' + narrativeRows.map(row => row.text).join(' ');
        fields.push(labelRow);
      } else {
        if (skillTimes.length) fields.push({ y: labelRow.y + 0.1, x: label.x, text: 'Skill Building Time: ' + skillTimes.join(' ') });
        for (const value of skillDurations) fields.push({ y: labelRow.y + 0.05, x: label.x, text: 'Skill Building Duration: ' + value });
        fields.push(labelRow);
        for (const [index, row] of narrativeRows.entries()) {
          const previous = narrativeRows[index - 1];
          if (skill && previous && previous.y - row.y > 1.65 * Math.max(previous.size, row.size)) {
            fields.push({ y: (previous.y + row.y) / 2, x: row.x, text: '' });
          }
          fields.push(row);
        }
      }
      fields.push({ y: right.bottom + 0.1, x: label.x, text: 'End audited field:' });
    }
    return [...textRows(fragments.filter(fragment => !consumed.has(fragment))), ...fields]
      .sort((a, b) => b.y - a.y || a.x - b.x)
      .map(row => row.text);
  }

  function addFormValues(lines, annotations) {
    for (const annotation of annotations) {
      if (annotation.subtype !== 'Widget' || !annotation.fieldValue) continue;
      const value = [annotation.fieldValue].flat().join(', ').trim();
      const labels = [annotation.alternativeText, annotation.fieldName].filter(Boolean)
        .map(label => label.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_]+/g, ' ').trim());
      const label = labels.find(candidate => headingKey(candidate) || noteIdentity(candidate + ': ' + value));
      if (!label || !value) continue;
      const key = headingKey(label);
      const index = lines.findIndex(line => line.replace(/:$/, '').trim().toLowerCase() === label.toLowerCase());
      if (index >= 0) {
        lines[index] = label.replace(/:$/, '') + ': ' + value;
      } else if (!key || !lines.some(line => headingKey(line) === key)) {
        lines.push(label.replace(/:$/, '') + ': ' + value);
      }
    }
  }

  async function readPages(file) {
    const pdf = await loadRespitePdfReader();
    const task = pdf.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
      useWasm: false,
      isEvalSupported: false,
      disableFontFace: true,
      useSystemFonts: true,
      enableXfa: false,
      stopAtErrors: true
    });
    try {
      const document = await task.promise;
      const pages = [];
      for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
        status.textContent = 'Reading page ' + pageNumber + ' of ' + document.numPages + '…';
        try {
          const page = await document.getPage(pageNumber);
          const content = await page.getTextContent();
          const hasFieldLabel = content.items.some(item => {
            const label = item.str?.trim() ?? '';
            return serviceKey(label) || noteHeaderFields.includes(headingKey(label));
          });
          const operatorList = hasFieldLabel ? await page.getOperatorList().catch(() => null) : null;
          const fragments = textFragments(content.items);
          const footer = pageFooter(fragments, page.view);
          const lines = pageLines(footer ? fragments.filter(fragment => !footer.skip.has(fragment)) : fragments, operatorList, pdf.OPS);
          const annotations = await page.getAnnotations().catch(() => []);
          addFormValues(lines, annotations);
          const readable = lines.some(line => /\p{L}/u.test(line) && !/^\s*page\s+\d+(?:\s+of\s+\d+)?\s*$/i.test(line));
          pages.push(readable
            ? { number: pageNumber, lines, footer }
            : { number: pageNumber, problem: 'No readable note text was extracted. The page may be scanned or blank.' });
          page.cleanup();
        } catch {
          pages.push({ number: pageNumber, problem: 'The PDF reader could not extract text from this page.' });
        }
      }
      return pages;
    } finally {
      await task.destroy();
    }
  }

  function resolveFooter(footer, previous) {
    if (footer?.kind !== 'number') return footer;
    const index = Number(footer.value);
    if (footer.value === '1' || (previous?.kind === 'page' && index === previous.index + 1)) {
      return { kind: 'page', index, total: 0 };
    }
    return { kind: 'id', value: footer.value };
  }

  function footerRelation(previous, current) {
    if (!current) return '';
    if (current.kind === 'page') {
      if (current.index === 1) return 'new';
      if (previous?.kind === 'page' && current.index === previous.index + 1 &&
          (!previous.total || current.index <= previous.total) &&
          (!previous.total || !current.total || previous.total === current.total)) return 'continuation';
      return 'unlinked';
    }
    if (previous?.kind === 'id') return previous.value === current.value ? 'continuation' : 'new';
    return '';
  }

  function continuationHeaders(lines, previousLines) {
    const previous = splitNote(previousLines.join('\n'));
    const recorded = new Set(previousLines.map(frameworkNormalized));
    const timeFields = ['shiftTime', 'respiteTime', 'skillTime'];
    const newHeaders = [];
    let start = 0;
    while (start < lines.length) {
      const line = lines[start];
      if (!line.trim()) {
        start += 1;
        continue;
      }
      const key = headingKey(line);
      if (!['metadata', 'member', 'serviceDate', 'staffName', ...timeFields].includes(key)) break;
      start += 1;
      if (/^End audited field:/i.test(line)) continue;
      const following = lines[start]?.trim();
      const inline = splitNote(line)[key]?.trim();
      const before = previous[key]?.split('\n')[0]?.trim();
      const nextIsValue = !inline && following && (frameworkNormalized(following) === frameworkNormalized(before) ||
        key === 'serviceDate' && frameworkDateKey(following) || timeFields.includes(key) && shiftRange(following));
      if (nextIsValue) start += 1;
      const value = inline || (nextIsValue ? following : '');
      const duplicate = key === 'metadata' ? recorded.has(frameworkNormalized(line)) :
        Boolean(before && frameworkNormalized(before) === frameworkNormalized(value));
      if (!duplicate && (value || key === 'metadata')) newHeaders.push(nextIsValue ? line.replace(/:?\s*$/, ': ') + following : line);
    }
    return { start, newHeaders };
  }

  function separateApprovalDate(lines) {
    const normalized = [];
    for (const line of lines) {
      const approval = /^(?:(?:[^\t]+)\t+)?Approval Date(?:\s*:\s*|\t+|$)(.*)$/i.exec(line);
      if (!approval) {
        normalized.push(line);
        continue;
      }
      const previous = normalized.at(-1)?.split(/\t+/).at(-1);
      const dateAbove = !approval[1] && previous && frameworkDateKey(previous);
      if (dateAbove) {
        const row = normalized.pop();
        const other = row.slice(0, -previous.length).trim();
        if (other) normalized.push('Approval reviewer: ' + other);
      }
      normalized.push('Approval Date: ' + (approval[1] || (dateAbove ? previous : '')));
    }
    return normalized;
  }

  function isPageBoilerplate(line) {
    return /^(?:page\s+\d+(?:\s+of\s+\d+)?|\d+\s*\/\s*\d+|MMIC\s*\/\s*RBHA(?:\s+(?:H2014|S515[01]))*|Respite (?:Report Notes?|Progress Notes?))$/i.test(line) ||
      /^New Hope of Arizona(?:,?\s+Inc\.?)?(?:\s+(?:(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)[ ,]+)?(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{4}(?:\s+\d{1,2}:\d{2}\s*[AP]M)?)?$/i.test(line);
  }

  function nonNarrativePage(lines) {
    const displayName = /^\p{Lu}[\p{L}'’.*-]+(?:[ ,]+\p{Lu}[\p{L}'’.*-]+){1,6}$/u;
    const indexHeading = /^(?:Report Index|Index of (?:Notes|Members)|Table of Contents|Included Members(?:\s+Progress Notes)?|Members Included in This Report)\s*:?$/i;
    const columns = /^(?:(?:member name|staff name|date of (?:service|shift)|service date|report date|page(?: no\.?| number)?|note (?:type|id)|report type)\s*)+$/i;
    const indexRow = line => {
      const cells = line.split(/\t+|\s*\.{2,}\s*/).map(cell => cell.trim()).filter(Boolean);
      const rowName = /^(.+?)(?:\s+(?:page\s+)?\d+)$/i.exec(line)?.[1];
      return cells.every(cell => displayName.test(cell) || frameworkDateKey(cell) || /^(?:page\s+)?\d+$/i.test(cell) || columns.test(cell)) ||
        Boolean(rowName && displayName.test(rowName)) ||
        /^(?:total\s+(?:members|notes|pages)\s*:?\s*\d+|(?:member|member name)\s*:\s*[\p{Lu}][\p{L}'’. *,\-]+)$/iu.test(line);
    };
    const text = lines.map(line => line.trim()).filter(Boolean);
    if (text.some(line => indexHeading.test(line)) && text.every(line => indexHeading.test(line) || indexRow(line))) return 'Report index';
    const approvalFields = ['approvalDate', 'approvalReviewer', 'signature', 'signedDate', 'signedTime', 'staffName', 'member', 'serviceDate'];
    const approvalPage = text.some(line => ['approvalDate', 'approvalReviewer'].includes(headingKey(line))) && text.every(line =>
      approvalFields.includes(headingKey(line)) || /^End audited field:/i.test(line) || /^Note (?:ID|number|#):|^(?:Record|Report) ID:/i.test(line) ||
      displayName.test(line) || frameworkDateKey(line) || /^(?:behavioral health (?:paraprofessional|technician|professional)|program supervisor|supervisor|electronically signed)$/i.test(line));
    return approvalPage ? 'Approval only' : '';
  }

  function collectNotes(pages) {
    const notes = [];
    const coverage = [];
    const nonNarrativePages = [];
    const continuedHeading = { respite: 'Respite summary:', skills: 'Skill Building Activities:', general: 'General Summary:',
      goals: 'Goals Reviewed:', progress: 'Progress Toward Goals:', guardian: 'Guardian Update:', signature: 'Staff Signature:',
      signedDate: 'Date Signed:', signedTime: 'Time Signed:', approvalDate: 'Approval Date:', approvalReviewer: 'Approval Reviewer:' };
    const createNote = () => ({
      lines: [], pages: new Set(), services: new Set(), id: '', member: '',
      openField: '', footer: null, generalType: ''
    });
    let note = createNote();
    function finishNote() {
      if (note.services.size) notes.push(note);
      else if (note.pages.size) {
        coverage.push({ pages: [...note.pages], reason: 'Readable text had no recognizable service summary or activity section.' });
      }
      note = createNote();
    }

    function appendLine(line, page, heading = headingKey(line)) {
      note.lines.push(line);
      note.pages.add(page);
      if (Object.hasOwn(continuedHeading, heading)) note.openField = heading;
      else if (heading && !/^End audited field:/i.test(line)) note.openField = '';
    }

    function rememberFooter(footer, page) {
      if (!footer || !note.pages.has(page)) return;
      note.footer = footer;
    }

    for (const page of pages) {
      if (page.problem) {
        finishNote();
        continue;
      }
      const footer = resolveFooter(page.footer, note.footer);
      let relation = footerRelation(note.footer, footer);
      const finishedNumbering = note.footer?.kind === 'page' && note.footer.total === note.footer.index;
      const generalType = page.lines.map(generalNoteType).find(Boolean);
      const generalPage = generalType || page.lines.some(line => serviceKey(line) === 'general') ||
        (relation === 'continuation' && note.services.has('general'));
      let lines = page.lines.filter(line => !generalNoteType(line) && !isPageBoilerplate(line) &&
        !(generalPage && /^(?:H2014|S515[01])$/i.test(line)));
      lines = separateApprovalDate(lines);
      const nonNarrative = nonNarrativePage(lines);
      if (nonNarrative) {
        nonNarrativePages.push({ page: page.number, type: nonNarrative });
        if (nonNarrative === 'Report index') continue;
        const sameId = lines.map(noteIdentity).some(identity => identity?.key === 'id' && note.id && note.id === identity.value);
        if (!note.services.size || relation !== 'continuation' && !sameId) continue;
        if (sameId) relation = 'continuation';
      }
      if (relation === 'new' || finishedNumbering) finishNote();
      if (generalType && relation !== 'continuation' && lines.some(line => headingKey(line) === 'member') && note.services.size) {
        finishNote();
      }
      const previousFields = splitNote(note.lines.join('\n'));
      const incomingFields = splitNote(lines.join('\n'));
      const changedHeader = ['serviceDate', 'shiftTime'].some(key => {
        const before = previousFields[key]?.split('\n')[0]?.trim();
        const after = incomingFields[key]?.split('\n')[0]?.trim();
        if (!before || !after || before === after) return false;
        if (key === 'serviceDate') return !frameworkDateKey(before) || frameworkDateKey(before) !== frameworkDateKey(after);
        const first = shiftRange(before);
        const second = shiftRange(after);
        return !first || !second || first.start !== second.start || first.end !== second.end;
      });
      const incomingMember = incomingFields.member?.split('\n')[0]?.trim();
      const differentMember = incomingMember && note.member && incomingMember !== note.member;
      if (note.services.size && (changedHeader || differentMember)) {
        if (relation === 'continuation') coverage.push({ pages: [...note.pages, page.number], boundary: true,
          reason: 'Continuation numbering conflicts with the member, date, or shift header. The records were checked separately.' });
        finishNote();
        relation = 'new';
      }
      if (nonNarrative === 'Approval only') {
        if (relation !== 'continuation') continue;
        const priorField = note.openField;
        appendLine('End audited field:', page.number);
        const adminFields = { signature: 'Staff Signature', signedDate: 'Date Signed', signedTime: 'Time Signed',
          approvalDate: 'Approval Date', approvalReviewer: 'Approval Reviewer' };
        for (const [key, label] of Object.entries(adminFields)) {
          const value = incomingFields[key];
          if (value && value !== previousFields[key]) appendLine(label + ': ' + value, page.number);
        }
        note.openField = priorField;
        rememberFooter(footer, page.number);
        continue;
      }
      const firstIdentity = noteIdentity(lines[0] ?? '');
      const matchesCurrent = Boolean(firstIdentity && note[firstIdentity.key] === firstIdentity.value);
      const linkedByFooter = relation === 'continuation' && (!firstIdentity || matchesCurrent || !note[firstIdentity.key]);
      const matchesId = firstIdentity?.key === 'id' && matchesCurrent;
      const priorField = note.openField;
      let start = 0;
      if (matchesId || linkedByFooter) {
        const header = continuationHeaders(lines, note.lines);
        start = header.start;
        for (const line of header.newHeaders) {
          const identity = noteIdentity(line);
          if (identity) note[identity.key] = identity.value;
          appendLine(line, page.number);
        }
      }
      if (relation === 'unlinked' && !matchesCurrent) {
        coverage.push({ pages: [page.number], reason: 'The bottom-left page number indicates a continuation, but its prior submission could not be linked.' });
        finishNote();
      }
      const canContinue = priorField && (linkedByFooter ||
        (firstIdentity?.key === 'id' && matchesCurrent));
      if (canContinue && start < lines.length && !headingKey(lines[start]) && !noteIdentity(lines[start])) {
        // Reopen the field after a bordered box ended at the prior page edge.
        appendLine(continuedHeading[priorField], page.number);
        while (start < lines.length && !headingKey(lines[start]) && !noteIdentity(lines[start])) {
          appendLine(lines[start], page.number, '');
          start += 1;
        }
      }
      if (start === lines.length && (canContinue || matchesId || linkedByFooter)) {
        note.pages.add(page.number);
        rememberFooter(footer, page.number);
        continue;
      }

      const remaining = lines.slice(start);
      if (linkedByFooter && !canContinue && remaining[0]?.trim() && !headingKey(remaining[0]) && !noteIdentity(remaining[0])) {
        coverage.push({ pages: [page.number], reason: 'The linked page includes text before any recognizable field. Verify which section it belongs to.' });
        appendLine('End audited field:', page.number);
      }
      const identities = remaining.map(noteIdentity).filter(Boolean);
      const hasServiceHeading = generalType || remaining.some(serviceKey);
      const sameId = matchesId || linkedByFooter || identities.some(identity => identity.key === 'id' && identity.value === note.id);
      if (!hasServiceHeading && !identities.length && !canContinue && !linkedByFooter) {
        finishNote();
        coverage.push({ pages: [page.number], reason: 'Readable text had no recognizable service heading or note identifier. Check for a continuation page or an unrecognized layout.' });
        continue;
      }
      if (note.services.size && !sameId && !canContinue) {
        if (!identities.length) {
          coverage.push({ pages: [...note.pages, page.number], boundary: true, reason: 'A service heading appeared on a new page without a linking note ID. Verify whether the sections belong to the same note.' });
        }
        finishNote();
      }
      for (const line of remaining) {
        const identity = noteIdentity(line);
        const service = serviceKey(line);
        const heading = headingKey(line);
        const header = (heading === 'serviceDate' || heading === 'shiftTime') ? splitNote(line)[heading] : '';
        const priorHeader = header && note.services.size ? splitNote(note.lines.join('\n'))[heading] : '';
        if (!linkedByFooter && priorHeader && header && priorHeader.trim() !== header.trim()) finishNote();
        if (identity && note.services.size && note[identity.key] !== identity.value &&
            (note[identity.key] || (identity.key === 'id' && !linkedByFooter))) {
          finishNote();
        } else if (service && note.services.has(service) && !sameId) {
          coverage.push({
            pages: [...new Set([...note.pages, page.number])],
            boundary: true,
            reason: 'A service heading repeated without a clear new note identifier. The sections were audited separately; verify the boundary.'
          });
          finishNote();
        }

        if (identity) note[identity.key] = identity.value;
        if (service) note.services.add(service);
        appendLine(line, page.number);
      }
      if (generalType) {
        note.generalType = generalType;
        note.services.add('general');
      }
      rememberFooter(footer, page.number);
    }
    finishNote();
    const accounted = new Set([...nonNarrativePages.map(entry => entry.page), ...notes.flatMap(record => [...record.pages]), ...coverage.flatMap(issue => issue.pages)]);
    for (const page of pages) {
      if (!page.problem && !accounted.has(page.number)) coverage.push({ pages: [page.number],
        reason: 'Readable text was not assigned to an audited record. Check this page against the original PDF.' });
    }
    return { notes, coverage, nonNarrativePages };
  }

  function auditNotes(notes) {
    let checked = 0;
    const exceptions = [];
    const records = [];
    const sectionsByNote = notes.map(note => {
      const sections = splitNote(note.lines.join('\n'));
      if (!sections.member && note.member) sections.member = note.member;
      return sections;
    });
    const comparisons = frameworkCompareRecords(sectionsByNote, notes.map(note => pageLabel([...note.pages])));
    for (const [index, note] of notes.entries()) {
      const sections = sectionsByNote[index];
      const pages = [...note.pages];
      const services = frameworkServicesForShift(sections, note.services.has('general')
        ? [...note.services].filter(service => service !== 'skills') : note.services);
      for (const { service, groups } of auditFunctionalRecord(sections, services, comparisons[index])) {
        if (!['integrity', 'administrative'].includes(service)) checked += 1;
        const result = {
          number: index + 1, pages,
          member: note.member || uniqueHeaderValue(sections.member),
          serviceDate: uniqueHeaderValue(sections.serviceDate),
          shift: uniqueHeaderValue(sections.shiftTime),
          service,
          label: {
            general: (note.generalType ? note.generalType + ' · ' : '') + 'General Summary',
            respite: 'S5151/S5150 Summary', skills: 'Skill Building Activities (H2014)',
            integrity: 'Documentation integrity', administrative: 'Administrative review'
          }[service],
          groups: groups.map(group => ({ title: group.activity ? group.title : '', activityName: group.activityName,
            messages: group.findings }))
        };
        records.push(result);
        const flagged = result.groups.filter(group => group.messages.some(message => message.status === 'review'));
        if (flagged.length) exceptions.push({ ...result, groups: flagged });
      }
    }
    return { checked, exceptions, records };
  }

  function pageLabel(pages) {
    return (pages.length === 1 ? 'Page ' : 'Pages ') + pages.join(', ');
  }

  function uniqueHeaderValue(text = '') {
    const values = [...new Set(text.split(/\r?\n/).map(line => line.replace(/\s+/g, ' ').trim()).filter(Boolean))];
    return values.length === 1 ? values[0] : '';
  }

  const serviceDateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeZone: 'UTC' });

  function serviceDay(value) {
    if (!value) return { key: '', label: 'Date of service unclear' };
    const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
    const us = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(value);
    if (!iso && !us) return { key: value, label: value };
    const [year, month, day] = (iso ? iso.slice(1) : [us[3], us[1], us[2]]).map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
      return { key: value, label: 'Check date of service · ' + value };
    }
    return { key: date.toISOString().slice(0, 10), label: serviceDateFormat.format(date) };
  }

  function groupMemoNotes(entries) {
    const notes = new Map();
    const days = new Map();
    for (const exception of entries) {
      if (!notes.has(exception.number)) {
        const note = {
          title: pageLabel(exception.pages),
          member: exception.member || 'Member unclear in PDF',
          date: exception.serviceDate,
          shift: exception.shift,
          services: []
        };
        notes.set(exception.number, note);
        const day = serviceDay(note.date);
        if (!days.has(day.key)) days.set(day.key, { label: day.label, notes: [] });
        days.get(day.key).notes.push(note);
      }
      notes.get(exception.number).services.push(exception);
    }
    return { count: notes.size, days: [...days.values()] };
  }

  function memoReport(fileName, pages, audit, coverage, nonNarrativePages = []) {
    const unreadable = pages.filter(page => page.problem);
    const supervisor = entry => entry.service === 'administrative' || entry.service === 'integrity';
    const narrativeIssues = audit.exceptions.filter(entry => !supervisor(entry));
    const supervisorIssues = groupMemoNotes(audit.exceptions.filter(supervisor));
    const exceptions = groupMemoNotes(narrativeIssues);
    const questions = narrativeIssues.reduce((count, record) => count + record.groups.reduce((total, group) =>
      total + group.messages.filter(message => message.status === 'review' && message.suggestion).length, 0), 0);
    return {
      file: fileName.replace(/[\r\n]/g, ' '),
      summary: exceptions.count + (exceptions.count === 1 ? ' note' : ' notes') + ' to review · ' +
        questions + (questions === 1 ? ' clarification question · ' : ' clarification questions · ') +
        audit.checked + ' service sections checked · ' + pages.length + ' PDF pages' +
        (supervisorIssues.count ? ' · Supervisor review on ' + supervisorIssues.count + (supervisorIssues.count === 1 ? ' note' : ' notes') : ''),
      empty: audit.checked ? 'No content gaps were flagged in the audited sections.' :
        'No service sections could be audited.',
      days: exceptions.days,
      allDays: groupMemoNotes(audit.records.filter(entry => !supervisor(entry))).days,
      supervisorDays: supervisorIssues.days,
      coverage: [
        ...(nonNarrativePages.length ? [{ title: 'Accounted-for non-narrative pages',
          items: nonNarrativePages.map(entry => pageLabel([entry.page]) + ': ' + entry.type) }] : []),
        { title: 'Unreadable pages', items: unreadable.map(page => pageLabel([page.number]) + ': ' + page.problem) },
        { title: 'Other coverage to verify', items: coverage.map(issue => pageLabel(issue.pages) + ': ' + issue.reason) }
      ]
    };
  }

  function findingDetails(message, supervisor = false) {
    const items = [];
    if (message.feedback) items.push([message.status === 'review' ? 'Why clarification is needed' : 'Note', message.feedback]);
    if (message.quote) {
      const quote = message.quote.replace(/\s+/g, ' ');
      items.push(['Evidence', '“' + quote.slice(0, 300) + (quote.length > 300 ? '…' : '') + '”']);
    }
    if (message.suggestion) items.push([supervisor ? 'Question for supervisor' : 'Question for staff', message.suggestion]);
    return items;
  }

  const reviewReminder = 'Check the original notes and confirm page coverage before using this memo.';

  function memoText(report) {
    const lines = ['BATCH PDF AUDIT — EXCEPTIONS MEMO', '', report.file, report.summary];
    if (!report.days.length) lines.push('', report.empty);
    const addDays = (days, supervisor = false) => {
      for (const day of days) {
        lines.push('', '════════════════════════════════════════', day.label, '════════════════════════════════════════');
        for (const note of day.notes) {
          lines.push('', note.title, 'Member: ' + note.member, 'Date of service: ' + (note.date || 'Unclear in PDF'));
          if (note.shift) lines.push('Shift: ' + note.shift);
          for (const service of note.services) {
            lines.push('', service.label);
            for (const group of service.groups) {
              if (group.title) lines.push('', group.title);
              const missing = group.messages.filter(message => message.status === 'review');
              if (missing.length) lines.push('  ' + clarificationSummary(missing));
              for (const message of group.messages) {
                lines.push('', '  ' + message.label + ' · ' + frameworkStatusLabels[message.status]);
                for (const [label, content] of findingDetails(message, supervisor)) lines.push('    ' + label + ': ' + content);
              }
            }
          }
        }
      }
    };
    addDays(report.allDays);
    if (report.supervisorDays.length) {
      lines.push('', 'SUPERVISOR REVIEW');
      addDays(report.supervisorDays, true);
    }
    lines.push('', 'PAGE COVERAGE');
    for (const group of report.coverage) {
      lines.push('', group.title, ...(group.items.length ? group.items.map(item => '  - ' + item) : ['  None flagged.']));
    }
    lines.push('', reviewReminder);
    return lines.join('\n');
  }

  function addMemoText(parent, tag, text, className) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = text;
    parent.append(element);
    return element;
  }

  function renderMemo(report) {
    memoView.replaceChildren();
    addMemoText(memoView, 'p', report.file, 'memo-summary');
    addMemoText(memoView, 'p', report.summary, 'memo-summary');
    if (!report.days.length) addMemoText(memoView, 'p', report.empty);
    renderMemoDays(memoView, report.days);
    if (report.allDays.length) {
      const all = addMemoText(memoView, 'details', '', 'activity-result');
      addMemoText(all, 'summary', 'All audited results');
      renderMemoDays(addMemoText(all, 'div', '', 'activity-details'), report.allDays, true);
    }
    if (report.supervisorDays.length) {
      const supervisor = addMemoText(memoView, 'section', '', 'memo-coverage');
      addMemoText(supervisor, 'h4', 'Supervisor review');
      renderMemoDays(supervisor, report.supervisorDays);
    }
    const coverage = addMemoText(memoView, 'section', '', 'memo-coverage');
    addMemoText(coverage, 'h4', 'Page coverage');
    for (const group of report.coverage) {
      addMemoText(coverage, 'p', group.title + (group.items.length ? '' : ' · None flagged'));
      if (group.items.length) {
        const items = addMemoText(coverage, 'ul', '');
        for (const item of group.items) addMemoText(items, 'li', item);
      }
    }
    addMemoText(coverage, 'p', reviewReminder, 'meta');
  }

  function renderMemoDays(parent, days, all = false) {
    for (const day of days) {
      const group = addMemoText(parent, 'section', '', 'memo-day');
      const dayHeader = addMemoText(group, 'div', '', 'memo-day-header');
      addMemoText(dayHeader, 'h4', day.label);
      addMemoText(dayHeader, 'span', day.notes.length + (day.notes.length === 1 ? ' note' : ' notes') + (all ? ' audited' : ' to review'));
      for (const note of day.notes) {
        const card = addMemoText(group, 'article', '', 'memo-note');
        const noteHeader = addMemoText(card, 'div', '', 'memo-note-header');
        addMemoText(noteHeader, 'h5', note.member);
        addMemoText(noteHeader, 'p', note.shift ? note.title + ' · Shift ' + note.shift : note.title, 'memo-locator');
        const services = addMemoText(card, 'div', '', 'memo-services');
        for (const service of note.services) renderMemoService(services, service);
      }
    }
  }

  function renderMemoService(parent, service) {
    const section = addMemoText(parent, 'section', '', 'memo-service memo-service-' + service.service);
    const supervisor = service.service === 'integrity' || service.service === 'administrative';
    if (service.groups.some(group => group.title)) addMemoText(section, 'h6', service.label);
    for (const group of service.groups) {
      const body = document.createElement('div');
      const missing = group.messages.filter(message => message.status === 'review');
      section.append(activityDisclosure(group.activityName || group.title || service.label, missing, body, false));
      for (const message of group.messages) {
        const finding = addMemoText(body, 'div', '', 'finding');
        const head = addMemoText(finding, 'div', '', 'finding-head');
        addMemoText(head, 'strong', message.label);
        addMemoText(head, 'span', frameworkStatusLabels[message.status], 'tag ' + message.status);
        for (const [label, content] of findingDetails(message, supervisor)) {
          const row = addMemoText(finding, 'p', '');
          addMemoText(row, 'strong', label + ' ');
          row.append(content);
        }
      }
    }
  }

  function clearResult() {
    result.hidden = true;
    memo.hidden = true;
    memo.value = '';
    memoView.replaceChildren();
    status.textContent = '';
  }
  input.addEventListener('change', clearResult);

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const file = input.files[0];
    if (!file || runButton.disabled) return;
    input.disabled = runButton.disabled = true;
    result.hidden = true;
    status.textContent = 'Opening PDF…';
    try {
      const pages = await readPages(file);
      const { notes, coverage, nonNarrativePages } = collectNotes(pages);
      const audit = auditNotes(notes);
      const report = memoReport(file.name, pages, audit, coverage, nonNarrativePages);
      memo.value = memoText(report);
      renderMemo(report);
      result.hidden = false;
      status.textContent = 'Batch audit complete. Review the memo below.';
    } catch (error) {
      status.textContent = error?.name === 'PasswordException'
        ? 'This PDF requires a password. Select an unlocked copy you are authorized to review.'
        : 'The PDF could not be opened. Check that it is a valid PDF and that both local auditor script files are available.';
    } finally {
      input.disabled = runButton.disabled = false;
    }
  });

  document.getElementById('batch-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(memo.value);
      status.textContent = 'Memo copied.';
    } catch {
      memo.hidden = false;
      memo.focus();
      memo.select();
      status.textContent = 'Memo selected. Use your browser’s Copy command.';
    }
  });

  document.getElementById('batch-download').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([memo.value], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'New-Hope-Batch-Audit-Memo.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
