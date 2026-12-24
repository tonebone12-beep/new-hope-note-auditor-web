'use strict';

const frameworkStatusLabels = { found: 'Supported', review: 'Needs clarification', skip: 'Not applicable' };

// The framework runs in the browser for both entry points. Patterns identify actors,
// actions and tasks within evidence units. They do not determine service eligibility.
const frameworkTopics = [
  ['taking out trash', /\b(?:trash|garbage|litter|rubbish)\b/i],
  ['cleaning the table', /\b(?:table cleanup|(?:wipe|wip\w+|clean\w*|clear\w*)[^.!?;]{0,24}\b(?:table|eating area|counter))\b/i],
  ['washing dishes', /\b(?:dish[ -]?washing|(?:wash\w*|rins\w*|scrubb\w*|dry\w*|return\w*|put away)\s+(?:(?:the|used|dirty|their)\s+)*(?:dishes|plates|utensils))\b/i],
  ['floor cleaning', /\b(?:swept|sweep\w*|vacuum\w*|floor clean\w*)\b/i],
  ['household organization', /\b(?:closet|bed-making|making (?:the|their|his|her) bed|(?:fitted|tucked)\s+[^.!?;]{0,24}sheets?|organiz\w* (?:their |the )?(?:bedroom|belongings)|belongings (?:list|checklist))\b/i],
  ['loading the washer', /\b(?:load\w*|plac\w*|put)\b[^.!?;]{0,45}\b(?:washer|washing machine)\b/i],
  ['choosing washer settings', /\b(?:wash cycle|washer (?:settings|controls))\b/i],
  ['transferring laundry', /\b(?:mov\w*|transfer\w*|load\w*|put)\b[^.!?;]{0,48}\bdryer\b/i],
  ['folding laundry', /\b(?:fold\w*[^.!?;]{0,20}(?:towels|shirts|clothes|laundry)|towel folding)\b/i],
  ['putting away laundry', /\b(?:laundry storage|(?:stor\w*|return\w*|put away)[^.!?;]{0,22}(?:folded laundry|clean towels|clean clothes))\b/i],
  ['laundry', /\blaundry\b/i],
  ['meal preparation', /\b(?:meal prep\w*|food prep\w*|recipe|ingredients|cooking|cheese crisps|popcorn|(?:prepar\w*|cook\w*|mak\w*|made)\s+(?:(?:the|an?|their)\s+)*(?:snacks?|lunch|dinner|food))\b/i],
  ['appliance safety', /\b(?:appliance safety|operat\w*[^.!?;]{0,30}(?:oven|stove|microwave) safely|hot surface precautions|damaged cord|electrical safety)\b/i],
  ['handwashing', /\b(?:hand[ -]?washing|wash\w*\s+(?:(?:their|his|her|the)\s+)?hands)\b/i],
  ['toothbrushing', /\b(?:tooth[ -]?brush\w*|brush\w*\s+(?:(?:their|his|her|the)\s+)?teeth)\b/i],
  ['shower routine', /\b(?:shower\w*|showering)\b/i],
  ['personal hygiene', /\b(?:personal hygiene|hygiene routine|putting away toiletries)\b/i],
  ['medication routine', /\b(?:medication (?:instructions?|routine|log(?:ging)?|record)|prescription label|prescribed dose)\b/i],
  ['reading and answering questions', /\b(?:reading comprehension|read(?:ing)? (?:a |the )?story|read[^.!?;]{0,40}questions?|answer\w* (?:the |comprehension )?questions?)\b/i],
  ['schoolwork', /\b(?:homework|schoolwork|assignment)\b/i],
  ['organizing project materials', /\b(?:poster|organiz\w* (?:the |their )?(?:information|materials)|project materials)\b/i],
  ['stacking cups', /\bstack(?:ed|ing)?\s+(?:(?:the|plastic|\d+|one|two|three|four)\s+)*cups\b/i],
  ['sharing materials', /\b(?:shar(?:e[ds]?|ing)\b[^.!?;]{0,35}\b(?:legos?|logos|materials|pieces|toys)|(?:legos?|logos|materials|pieces|toys)\b[^.!?;]{0,35}\bsharing)\b/i],
  ['turn-taking', /\b(?:turn[- ]taking|tak(?:e|ing) turns|took turns|(?:ask\w*|wait\w*)[^.!?;]{0,18}\b(?:for (?:a |their |his |her )?turn|until (?:the |a )?peer finished))\b/i],
  ['conversation and peer interaction', /\b(?:conversation|greet\w* (?:the |a )?peers?|asked (?:a |the )?peer to join|invit\w* (?:a |the )?(?:peer|another member)|introduc\w* (?:self|himself|herself|themselves)|respectful communication)\b/i],
  ['boundaries and consent', /\b(?:personal boundaries|personal space|ask\w* (?:first |a peer )?before borrow\w*|asking permission|peer['’]s refusal)\b/i],
  ['choice-making', /\b(?:choice[- ]making|decision[- ]making|(?:chose|selected|choosing)\b[^.!?;]{0,35}\b(?:from|between) (?:two|three|the) (?:options|programs|activities))\b/i],
  ['problem-solving', /\b(?:problem[- ]solving|find\w* (?:the |a )?missing item|asking for help|requested help locating)\b/i],
  ['coping with a positive memory', /\bpositive[- ]memor(?:y|ies)\b/i],
  ['breathing to regulate emotions', /\b(?:star breathing|breathing technique|deep breathing)\b/i],
  ['self-regulation', /\b(?:self[- ]regulat\w*|coping strateg\w*|regulation break|calm\w* down|de[- ]?escalat\w*)\b/i],
  ['transitions and planning', /\b(?:transition preparation|visual (?:list|schedule)|daily schedule|identified the next (?:stop|activity)|prepar\w* for (?:the )?drop[- ]?off)\b/i],
  ['transportation', /\b(?:transport\w*|picked (?:up|the member up)|dropped (?:off|the member off)|drove|rode|seat ?belt)\b/i, true],
  ['sleep monitoring', /\b(?:sleeping|slept|asleep|sleep checks?|overnight checks?|bed checks?|went to sleep)\b/i, true],
  ['meals and snacks', /\b(?:ate|had|served|offered)\s+(?:a |the |their )?(?:lunch|dinner|breakfast|snack|meal)\b/i, true],
  ['leisure', /\b(?:movie|television|TV|board game|favorite show|preferred (?:show|game)|leisure|played at the park|played with Legos)\b/i, true],
  ['community outing', /\b(?:community outing|went to the park|walked to the library|visited the park|out in the community)\b/i, true]
];

const frameworkSegmenter = new Intl.Segmenter('en', { granularity: 'sentence' });
const frameworkMember = /\b(?:member|youth|client|he|she|they)\b/i;
const frameworkStaff = /\b(?:DSPs?|staff|(?:the )?writer|coach|mentor|I)\b/i;
const frameworkReport = /^(?:(?:the |his |her |their )?(?:guardian|parent|caregiver|mother|father)\b|(?:per|according to) (?:the |his |her |their )?(?:guardian|parent|caregiver|mother|father)\b)|\b(?:DSP|staff)\s+(?:informed|updated|told|recommended to)\s+(?:the )?(?:guardian|parent|caregiver)\b/i;
const frameworkHistory = /^(?:historically|previously|yesterday|last (?:week|shift|session|month)|at home yesterday)\b|\b(?:during (?:a |the )?(?:prior|previous) (?:shift|session)|last night|at home yesterday)\b/i;
const frameworkPlan = /^(?:goal\b|(?:written|authorized|treatment|service plan) goal\b)|\b(?:will (?:practice|work on|continue|learn)|plans? to|would like to|is expected to|proposed for|scheduled for|next (?:shift|session|visit)|in the future)\b/i;
const frameworkVague = /^\s*(?:(?:the )?(?:member|youth|client|he|she|they)\s+)?(?:(?:was|were|stayed|seemed|remained|appeared)\s+)?(?:cooperative|engaged|fine|good|happy|did well|had a good day|participated|participated appropriately)(?:\s+(?:during|throughout|in|for)\b[^.!?;]*)?[.!?]?\s*$/i;
const frameworkPastAction = /\b(?:member|youth|client|he|she|they)\s+(?:(?:also|then|later|initially|independently|with (?:staff )?(?:help|support))\s+)*(?:asked|answered|said|stated|requested|selected|chose|gathered|found|located|handed|placed|put|packed|picked up|took out|took the|took a turn|took turns|waited|shared|invited|greeted|started a conversation|introduced|listened to|followed|responded by|used|recalled|read|wrote|drew|checked|washed|rinsed|scrubbed|dried|brushed|folded|loaded|unloaded|swept|vacuumed|cleaned|wiped|cleared|disposed of|cooked|made|prepared|set|moved|finished|completed|attempted|tried|declined|refused|stopped|left|did not (?:want to |finish|complete|participate|join)|could not|was unable to|needed help|became upset|grabbed|returned|slept|woke|was asleep|was awake|buckled|fastened|ate|drank|rode|walked|sat|went|watched|played)\b/i;
const frameworkResult = /\b(?:completed|finished|partially|attempted|tried|declined|refused|stopped|left (?:the rest|[^.!?;]{0,30} unfinished)|did not (?:finish|complete|participate|join)|could not|was unable to|needed help|returned to)\b/i;
const frameworkDiscreteStep = /\b(?:answered|gathered|found|located|handed|placed|put|packed|picked up|took out|took a turn|waited|shared|invited|selected|chose|checked|washed|rinsed|scrubbed|dried|brushed|folded|loaded|unloaded|swept|vacuumed|cleaned|wiped|cleared|disposed of|wrote|set|recalled)\b/i;
const frameworkStacked = /\b(?:member|youth|client|he|she|they)\s+(?:(?:also|then|independently)\s+)*stacked\s+(?:\d+|one|two|three|four|five|the cups|cups)\b/i;
const frameworkUnlinkedLeisure = /\b(?:played\s+(?:with\s+)?(?:cards|Legos?|(?:a |the )?(?:board |video )?game)|watched\s+(?:a |the )?(?:movie|show|television|TV))\b/i;
const frameworkTeaching = /\b(?:DSPs?|staff|writer|coach|mentor|I)\s+(?:(?:then|also|directly|first|physically)\s+)*(?:read (?:[^.!?;]{0,32}\s)?(?:questions?|directions?|instructions?|steps?)\s+(?:out loud|aloud)|pointed (?:to|at|out)|broke (?:[^.!?;]{0,40}) into steps|asked (?:the )?(?:member|youth|client|them|him|her)\s+(?:to|how|what|which|where|when)|showed (?:the )?(?:member|youth|client|them|him|her)\b|practiced [^.!?;]{1,35} with (?:the )?(?:member|youth|client)|set up (?:a |the )?(?:checklist|visual schedule)|placed (?:[^.!?;]{0,28}) within reach|held (?:[^.!?;]{0,28}) steady|handed (?:the )?(?:member|youth|client) (?:a |the )?(?:checklist|visual|picture card)|role[- ]played|coached|taught)\b/i;
const frameworkRespiteSupport = /\b(?:DSPs?|staff|writer|coach|I)\s+(?:(?:then|also|regularly|periodically)\s+)*(?:checked|kept (?:an eye on|watch)|stayed with|remained with|sat with|stood nearby|watched|escorted|accompanied|transported|drove|picked (?:up|the member up)|dropped (?:off|the member off)|secured|fastened|helped|assisted|monitored|supervised|(?:completed|conducted|performed|made|provided)\s+(?:(?:regular|hourly|safety|overnight|sleep|bed)\s+)*checks)\b|\b(?:safety|overnight|sleep|bed) checks (?:were )?(?:completed|performed|made|conducted)\b/i;
const frameworkIndependent = /\b(?:member|youth|client|he|she|they)\b[^.!?;]{0,65}\b(?:independently|without (?:staff )?(?:assistance|help|prompts?|cues?))\b/i;
const frameworkSupportMethod = /\b(?:verbal|visual|written|gestural|physical|hands[- ]on|partial|full|minimal|moderate|maximal)\s+(?:prompts?|cues?|reminders?|instructions?|assistance|guidance|support|help)|\b(?:one|two|three|four|\d+)\s+(?:prompts?|reminders?|cues?)\b|\b(?:hand[- ]over[- ]hand|with (?:a |the )?(?:visual checklist|picture card|written steps)|pointed (?:to|at)|read\b[^.!?;]{0,55}\b(?:aloud|out loud))\b/i;

function frameworkSentences(text = '') {
  const blocks = text.split(/\r?\n(?=\s*(?:DSP (?:intervention|support)|staff (?:intervention|support|teaching)|(?:observed )?(?:member )?(?:response|reaction|outcome)|(?:session )?outcome|support level)\s*[:–—-])/i);
  return blocks.flatMap(block => Array.from(frameworkSegmenter.segment(block.replace(/\s*\n\s*/g, ' ').trim()),
    part => part.segment.trim())).flatMap(sentence => sentence.split(/(?<=;)\s+/)).filter(Boolean);
}

function frameworkSource(sentence) {
  if (frameworkReport.test(sentence) || outsideSessionReport.test(sentence)) return 'reported';
  if (frameworkHistory.test(sentence)) return 'historical';
  if (frameworkPlan.test(sentence)) return 'planned';
  return 'delivered';
}

function frameworkTopicsFor(text, service) {
  const matches = frameworkTopics.filter(([, pattern, respiteOnly]) =>
    (!respiteOnly || service === 'respite') && pattern.test(text)).map(([name]) => name);
  const specificHygiene = matches.some(name => /handwashing|toothbrushing|shower/.test(name));
  const specificLaundry = matches.some(name => /washer|transferring laundry|folding laundry|putting away laundry/.test(name));
  return matches.filter(name => !(name === 'personal hygiene' && specificHygiene) && !(name === 'laundry' && specificLaundry));
}

function frameworkExcerpt(candidates) {
  return candidates.filter(Boolean).reduce((shortest, text) => !shortest || text.length < shortest.length ? text : shortest, '');
}

function frameworkFinding(label, quote, feedback, question) {
  return criterion(label, quote, feedback, question);
}

function frameworkSkip(label, feedback) {
  return { label, status: 'skip', quote: '', feedback, suggestion: '' };
}

function frameworkTeachingEvidence(text) {
  const action = text.replace(/^(?:DSP (?:intervention|support)|staff (?:intervention|support|teaching))\s*[:–—-]\s*/i, 'DSP ');
  const generic = /^(?:the )?(?:DSP|staff|writer|coach|mentor)\s+(?:provided (?:support|assistance|help)|assisted(?: (?:the )?member)?)(?: (?:as needed|throughout(?: the (?:activity|session))?|during the (?:activity|session)))?[.!?;]?$/i;
  if (generic.test(action.trim())) return '';
  const namedStaffAction = frameworkStaff.test(action) &&
    (frameworkTeaching.test(action) || teachingAction.test(action) || documentedTeaching.test(action) ||
      conjoinedModeling.test(action) || passiveTeaching.test(action));
  if (namedStaffAction && !/\b(?:did not|never)\s+(?:teach|prompt|model|guide|assist|demonstrate)\b/i.test(text)) return text;
  return '';
}

function frameworkMemberEvidence(text, contextual = false) {
  if (frameworkVague.test(text) || vagueReaction.test(text)) return '';
  const label = [...(text + '\n').matchAll(skillReactionLabel)].find(match => match.index === 0);
  const action = label ? text.slice(label[0].trimEnd().length).trim() : text;
  if (frameworkVague.test(action) || vagueReaction.test(action) || missingReaction.test(action)) return '';
  if (frameworkPastAction.test(action) || frameworkStacked.test(action) || memberCleanup.test(action) || observedSkillStep.test(action) ||
      observedHandwashing.test(action) || (label && contextual && !frameworkStaff.test(action) &&
        /^(?:(?:partially|independently|only)\s+)?(?:completed|finished|attempted|declined|refused|washed|rinsed|answered|waited|used|gathered|could not|was unable to)\b/i.test(action))) {
    return text;
  }
  return '';
}

function frameworkSplitActivities(entry, service) {
  const titleTopics = frameworkTopicsFor(entry.heading || '', service);
  const frames = frameworkSentences(entry.text).flatMap(text => {
    if (frameworkSource(text) !== 'delivered') return [];
    const topics = frameworkTopicsFor(text, service);
    // A leisure aside does not inherit the preceding skill by adjacency.
    if (service !== 'respite' && !topics.length && frameworkUnlinkedLeisure.test(text) &&
        !frameworkTeachingEvidence(text) && !sessionSkillWork.test(text)) return [];
    if (topics.length < 2) return [{ text, topics }];
    // Cut only at another explicitly introduced actor. Keep the original excerpt.
    const pieces = text.split(/\s+(?=(?:and then |then |and |while )?(?:the )?(?:DSP|staff|member|youth|client)\s+(?:then\s+)?(?:worked on|started|began|practiced|washed|cleaned|cooked|folded|used|took|demonstrated|prompted|modeled)\b)/i);
    return pieces.map(piece => ({ text: piece, topics: frameworkTopicsFor(piece, service) }));
  });
  if (service !== 'respite') {
    for (const [index, frame] of frames.entries()) {
      if (!staffSuggestedBreak.test(frame.text) ||
          /\bto (?:the )?(?:guardian|parent|caregiver)\b/i.test(frame.text)) continue;
      const nearby = frames.slice(Math.max(0, index - 1), index + 2);
      if (!nearby.some(item => regulationContext.test(item.text))) continue;
      for (const item of nearby) {
        if (!item.topics.length && (item === frame || regulationContext.test(item.text) ||
            /\b(?:returned|came back|rejoined)\b[^.!?;]{0,35}\b(?:after|from) the break\b/i.test(item.text))) {
          item.topics = ['self-regulation'];
        }
      }
    }
  }
  const scope = [...new Set([...titleTopics, ...frames.flatMap(frame => frame.topics)])];
  const units = new Map();
  const targetEvidence = new Map();
  const unlinked = [];
  const unclearActor = [];
  let previousActor = '';
  let current = titleTopics.length === 1 ? titleTopics[0] : '';
  const add = (topic, text) => {
    if (!units.has(topic)) units.set(topic, []);
    if (text) units.get(topic).push(text);
  };
  if (current) add(current);
  for (const frame of frames) {
    if (frame.topics.length === 1) current = frame.topics[0];
    const pronoun = /^(?:and |then )?(?:he|she|they)\b/i.test(frame.text);
    if (pronoun && previousActor !== 'member' && frameworkMemberEvidence(frame.text, true)) {
      unclearActor.push(frame.text);
      if (current) add(current);
      continue;
    }
    if (frameworkStaff.test(frame.text) || frameworkMember.test(frame.text)) {
      previousActor = frameworkPastAction.test(frame.text) || /^(?:the )?(?:member|youth|client)\b/i.test(frame.text) ? 'member' : 'staff';
    }
    if (frame.topics.length > 1) {
      const directList = memberCleanup.test(frame.text) && /\b(?:such as|including)\b/i.test(frame.text) &&
        frame.topics.every(topic => ['taking out trash', 'cleaning the table'].includes(topic));
      for (const topic of frame.topics) {
        add(topic, directList ? frame.text : '');
        if (service !== 'respite' && (sessionSkillWork.test(frame.text) || frameworkMemberEvidence(frame.text) ||
            frameworkTeachingEvidence(frame.text))) targetEvidence.set(topic, frame.text);
      }
      if (!directList) unlinked.push(frame.text);
      current = '';
    } else if (current || scope.length < 2) {
      add(current || scope[0] || '', frame.text);
    } else if (frameworkTeachingEvidence(frame.text) || frameworkMemberEvidence(frame.text, true) ||
        frameworkSupportMethod.test(frame.text)) {
      unlinked.push(frame.text);
    }
  }
  if (!units.size) add('');
  return {
    units: [...units].map(([topic, lines]) => ({ topic, lines, statedTarget: targetEvidence.get(topic),
      heading: units.size === 1 ? entry.heading : '',
      label: units.size === 1 && entry.topic ? entry.topic : topic })),
    unlinked, unclearActor
  };
}

function frameworkBreakEvidence(lines) {
  if (!lines.some(line => regulationContext.test(line))) return '';
  return frameworkExcerpt(lines.filter(line => staffSuggestedBreak.test(line) &&
    !/\bto (?:the )?(?:guardian|parent|caregiver)\b/i.test(line)));
}

function frameworkSkillFindings(unit, sections) {
  const { topic, heading, lines } = unit;
  const narrative = lines.join(' ');
  if (placeholderText.test(narrative)) {
    return [frameworkFinding('Placeholder text', '', 'This activity contains placeholder text.',
      'Is this a test entry, or what skill-building activity actually occurred?')];
  }
  const namedTarget = heading && !/\b(?:watching (?:a |the )?movie|TV|television|recreational activity|board game)\b/i.test(heading)
    ? heading : '';
  const target = namedTarget || unit.statedTarget || frameworkExcerpt(lines.filter(line => {
    if (sessionMemoryOrSharing.test(line)) return sessionSkillWork.test(line) || Boolean(frameworkTeachingEvidence(line));
    return Boolean((frameworkTopicsFor(line, 'skills').length || describedSkill.test(line) || referenceSkillPattern.test(line)) &&
      (frameworkMemberEvidence(line) || frameworkTeachingEvidence(line) || referenceSkillContext.test(line) ||
        memberCleanup.test(line) || observedHandwashing.test(line))) ||
      (/\b(?:targeted|practiced|worked on)\b/i.test(line) &&
        /\b(?:skill|sequenc\w*|sort\w*|match\w*|organiz\w*|coping|self[- ]regulat\w*)\b/i.test(line));
  }));
  const regulationBreak = frameworkBreakEvidence(lines);
  const teaching = frameworkExcerpt(lines.map(frameworkTeachingEvidence)) || regulationBreak;
  const modeled = lines.filter(line => frameworkTeachingEvidence(line) &&
    /\b(?:demonstrated|modeled|modelled|showed)\b/i.test(line));
  const support = frameworkExcerpt([...modeled, ...lines.filter(line =>
    ((frameworkStaff.test(line) || frameworkMemberEvidence(line) || Boolean(teaching) || /^support level\s*:/i.test(line)) &&
      frameworkSupportMethod.test(line) && !/\b(?:no|without)\s+(?:any\s+)?(?:verbal|visual|physical)\b/i.test(line)) ||
      frameworkIndependent.test(line) || (frameworkMember.test(line) &&
        (noAdditionalSupport.test(line) || /\bwithout (?:additional|further) (?:prompts?|cues?|assistance)\b/i.test(line))))]) || regulationBreak;
  const peerTarget = /\b(?:positive peer interaction|social skills|peer interaction|peer conversation|peer boundaries|sharing with peers|turn-taking with peers)\b/i.test(heading) ||
    /\b(?:peer|another member)\b/i.test(narrative) && /\b(?:sharing|turn-taking|conversation|boundaries)\b/i.test(topic);
  const casualPeerActivity = line => peerTarget && /\b(?:watched|played|went|sat)\b/i.test(line) &&
    !/\b(?:talk\w*|conversation|turn\w*|shar\w*|invit\w*|greet\w*|repl\w*|respond\w*|declin\w*|refus\w*|permission|space|boundar\w*)\b/i.test(line);
  const actions = lines.filter(line => !casualPeerActivity(line) &&
    frameworkMemberEvidence(line.replace(frameworkUnlinkedLeisure, ''), Boolean(topic || heading)));
  const response = frameworkExcerpt(actions);
  const completed = frameworkExcerpt(actions.filter(line =>
    frameworkResult.test(line) || frameworkDiscreteStep.test(line) || memberCleanup.test(line) ||
    observedSkillStep.test(line) || observedHandwashing.test(line) || frameworkStacked.test(line)));
  const jointMemory = !teaching && lines.some(line => /\bDSP and (?:the )?member (?:started|began)\b[^.!?;]{0,85}\bpositive[- ]memory\b/i.test(line));
  const context = topic ? ' during ' + topic : '';
  const findings = [
    frameworkFinding('Target skill', target, 'The entry does not clearly identify the functional skill addressed.',
      'What specific skill did the member work on in this activity?'),
    frameworkFinding('Staff teaching or practice support', teaching,
      jointMemory ? 'The DSP and member started the positive-memory activity together. The DSP’s teaching action is unclear.' :
        'The entry does not clearly link a staff teaching action to this skill.',
      jointMemory ? 'What did the DSP say, show, or ask the member to do during the positive-memory activity?' :
        !support ? 'What did the DSP do to help' + context + ', and what type or amount of support did the member receive?' :
        'What did the DSP say, show, ask, or do to help the member' + context + '?'),
    frameworkFinding('Observed member response', response, 'Participation or a general impression does not describe a concrete response.',
      completed ? 'What did the member actually do or say' + context + '?' : ''),
    frameworkFinding('Support level', support, 'The type or amount of support for this skill is unclear.',
      teaching || jointMemory ? 'What type or amount of support did the member need' + context + ', or which step did they do independently?' : ''),
    frameworkFinding('Session outcome', completed, 'The entry does not say what the member attempted, completed, left unfinished, or declined.',
      'Which step did the member attempt, complete, leave unfinished, or decline' + context + '?')
  ];
  if (support && support === regulationBreak) {
    findings[3].feedback = 'Support type: a staff-suggested break for self-regulation. Any stated duration describes the break.';
  }

  if (peerTarget) {
    const peer = frameworkExcerpt(lines.filter(line => /\b(?:peer|another member|another youth)\b/i.test(line) &&
      (frameworkMemberEvidence(line) || frameworkTeachingEvidence(line)) &&
      /\b(?:talk\w*|conversation|turn\w*|wait\w*|shar\w*|invit\w*|greet\w*|repl\w*|respond\w*|declin\w*|refus\w*|permission|space|boundar\w*)\b/i.test(line)));
    findings.push(frameworkFinding('Peer interaction', peer,
      'Being near peers or interacting with staff does not identify a peer-directed practice opportunity.',
      'What opportunity did the DSP set up with a peer, and what did the member do or decline?'));
  }
  const independentCompletion = lines.some(line => /\b(?:completed|finished)\s+(?:the |this |their |his |her )?(?:entire |whole )?(?:activity|task|routine)\s+independently\b/i.test(line));
  const sameTaskHelp = /\b(?:physical assistance|hand[- ]over[- ]hand|full assistance|(?:needed|required|received) (?:verbal |visual )?(?:prompts?|cues?))\b/i.test(narrative);
  if (independentCompletion && sameTaskHelp && !/\b(?:initially|later|then|after|before|first)\b/i.test(narrative)) {
    findings.push(frameworkFinding('Conflicting support details', '', 'The entry describes independent completion and assistance without distinguishing the steps.',
      'Which steps did the member do independently and which steps received support?'));
  }
  if (sections.goals?.trim() && !missing.test(sections.goals)) {
    const goal = topic ? frameworkExcerpt(sections.goals.split('\n').flatMap(frameworkSentences).filter(line =>
      frameworkTopicsFor(line, 'skills').includes(topic))) : '';
    if (goal && target) findings.push(frameworkFinding('Supplied goal connection', goal));
    else if (/\b(?:worked toward|targeted|addressed|met)\s+(?:the |their )?(?:plan |authorized |treatment )?goal\b/i.test(narrative)) {
      findings.push(frameworkFinding('Supplied goal connection', '', 'The note claims a goal connection without identifying the supplied goal this activity supports.',
        'Which supplied goal does this activity relate to, and how?'));
    }
  }
  return findings;
}

function frameworkRespiteFindings(unit, shift) {
  const { lines, topic } = unit;
  const activity = frameworkExcerpt(lines.filter(line => frameworkTopicsFor(line, 'respite').length ||
    (frameworkMember.test(line) && /\b(?:ate|played|walked|visited|rested|showered|transitioned|joined|received care)\b/i.test(line))));
  const support = frameworkExcerpt([...lines, ...shift].filter(line => frameworkRespiteSupport.test(line) ||
    staffAction.test(line) || passiveTeaching.test(line)));
  const response = frameworkExcerpt(lines.filter(line => frameworkMemberEvidence(line, Boolean(topic)) ||
    (frameworkMember.test(line) && overnightEvidence(line))));
  return [
    frameworkFinding('Activity or routine', activity, 'The note does not identify what respite activity, care, or routine actually occurred.',
      'What activity, routine, or respite service took place during this shift?'),
    frameworkFinding('Staff support', support, 'The note does not describe actual staff supervision, assistance, or safety monitoring.',
      'What did the DSP supervise, help with, or check during this routine?'),
    frameworkFinding('Observable member response', response, 'The note does not describe an observable member action or status.',
      'What did the member do or say, or what status did staff observe during the routine?')
  ];
}

function frameworkService(sections, service) {
  const text = sections[service] ?? '';
  const skill = service !== 'respite';
  const overnight = frameworkSleepShift(sections);
  if (skill && ((service !== 'general' && explicitNone.test(text.trim())) || (overnight && missing.test(text.trim())))) {
    return [{ title: 'Skill building', findings: [
      frameworkSkip('Skill building', 'No skill-building activity was documented for this shift.')
    ] }];
  }
  if (missing.test(text.trim()) || placeholderText.test(text.trim())) {
    const placeholder = placeholderText.test(text.trim());
    return [{ title: 'Documentation', findings: [frameworkFinding(placeholder ? 'Placeholder text' : 'Missing service narrative', '',
      placeholder ? 'The note contains placeholder text.' : 'The selected service section has no readable narrative.',
      placeholder ? 'Is this a test note, or what service was actually provided?' : 'What service was actually provided in this section?')] }];
  }
  const entries = skill ? skillEntries(text) : [{ text }];
  const grouped = entries.map(entry => frameworkSplitActivities(entry, service));
  const count = grouped.reduce((sum, entry) => sum + entry.units.length, 0);
  const shiftWide = skill ? [] : frameworkSentences(text).filter(line => frameworkSource(line) === 'delivered' &&
    /\b(?:throughout (?:the |this )?(?:shift|session)|for the entire shift|all night)\b/i.test(line));
  let number = 0;
  const results = grouped.flatMap(entry => {
    const items = entry.units.map(unit => {
      number += 1;
      const named = unit.label || unit.heading;
      return {
        title: unit.heading || named || (count > 1 ? 'Activity ' + number : skill ? 'Skill practice details' : 'Respite details'),
        activity: Boolean(named || count > 1),
        activityName: named,
        findings: skill ? frameworkSkillFindings(unit, sections) : frameworkRespiteFindings(unit, shiftWide)
      };
    });
    if (entry.unlinked.length) items.push({ title: 'Activity linkage', activity: true, findings: [{
      ...frameworkFinding('Unlinked evidence', '', 'The note mentions multiple activities without clearly tying this intervention or response to one activity.',
        'Which activity did this staff action or member response belong to?'), quote: frameworkExcerpt(entry.unlinked)
    }] });
    if (entry.unclearActor.length) items.push({ title: 'Action attribution', activity: true, findings: [{
      ...frameworkFinding('Unclear attribution', '', 'A pronoun describes an action without a clear member or staff actor.',
        'Who performed the action described here?'), quote: frameworkExcerpt(entry.unclearActor)
    }] });
    return items;
  });
  const delivered = frameworkSentences(text).filter(line => frameworkSource(line) === 'delivered');
  if (!delivered.length) results.unshift({ title: 'Service delivery', findings: [
    frameworkFinding('Delivered service', '', 'This section describes reported, historical, or planned information without a delivered service narrative.',
      'What service did the DSP actually provide during this shift?')
  ] });
  return results;
}

function frameworkSleepShift(sections) {
  const text = sections.respite ?? '';
  const delivered = frameworkSentences(text).filter(line => frameworkSource(line) === 'delivered');
  if (!delivered.some(line => overnightEvidence(line)) || delivered.some(line => observedActivities.test(line))) return false;
  const range = shiftRange(sections.shiftTime);
  const overnightHours = range && ((range.start >= 21 * 60 && (range.end > range.start || range.end <= 8 * 60)) ||
    (range.start < 6 * 60 && range.end <= 8 * 60));
  return Boolean(overnightHours || delivered.some(line =>
    /\b(?:overnight|slept all night|sleep checks?|bed checks?|safety checks?)\b/i.test(line)));
}

function frameworkServicesForShift(sections, recognized) {
  const services = [...recognized];
  if (services.includes('respite') && !services.includes('skills') && frameworkSleepShift(sections)) services.push('skills');
  return services;
}

function frameworkDateKey(value) {
  const match = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(value) || /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  if (!match) return '';
  const [year, month, day] = (match[1].length === 4 ? match.slice(1) : [match[3], match[1], match[2]]).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? date.toISOString().slice(0, 10) : '';
}

function frameworkIntegrity(sections) {
  const content = [];
  const administrative = [];
  const normalized = text => (text ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const respite = normalized(sections.respite);
  const skill = normalized(sections.skills ?? sections.general);
  if (respite.length >= 25 && skill.length >= 25 && respite === skill) {
    content.push(frameworkFinding('Duplicate service narratives', '', 'The respite and skill-building sections contain the same narrative.',
      'Which details describe respite and which describe targeted skill practice during this shift?'));
  }
  const progress = [...frameworkSentences(sections.progress), ...frameworkSentences(sections.skills ?? sections.general)]
    .find(line => /\b(?:made (?:good |significant )?progress|has improved|improved over time|is improving|mastered (?:the |their )?goal)\b/i.test(line) &&
      !frameworkReport.test(line) && !/\b(?:after the break|during this (?:session|activity)|within the session)\b/i.test(line));
  if (progress && !/\b(?:compared (?:with|to)|previously|last (?:visit|session|week)|from \d+ to \d+|fewer (?:prompts|cues) than)\b/i.test(
    (sections.progress ?? '') + ' ' + (sections.skills ?? sections.general ?? ''))) {
    content.push(frameworkFinding('Progress comparison', '', 'The note claims progress or mastery without a comparison to earlier performance.',
      'What earlier observation can be compared with this session’s performance?'));
  }
  const skillSentences = frameworkSentences(sections.skills ?? sections.general).filter(line => frameworkSource(line) === 'delivered');
  const contradiction = [
    skillSentences.some(line => /^no (?:targeted )?skill/i.test(line) && explicitNone.test(line)) &&
      skillSentences.some(line => frameworkTeachingEvidence(line) ||
        (frameworkTopicsFor(line, 'skills').length && frameworkMemberEvidence(line))),
    (sections.respite ?? '').match(/\b(?:slept|was asleep) (?:throughout|for) the entire shift\b/i) &&
      /\b(?:member|youth|client)\s+(?:went on|played|ate|practiced)\b/i.test(sections.respite)
  ].some(Boolean);
  if (contradiction) content.push(frameworkFinding('Conflicting service details', '', 'Two statements in the same service section appear inconsistent.',
    'Which statement accurately describes what happened during this shift?'));

  const dates = (sections.serviceDate ?? '').split('\n').map(value => value.trim()).filter(Boolean);
  const dateKeys = dates.map(frameworkDateKey);
  if (Object.hasOwn(sections, 'serviceDate') && (!dates.length ||
      dates.some((value, i) => /^\d/.test(value) && !dateKeys[i]) ||
      new Set(dates.map((value, i) => dateKeys[i] || value)).size > 1)) {
    administrative.push(frameworkFinding('Service date', '', 'The service date is empty, inconsistent, or could not be validated.',
      'What date of service should appear on this note?'));
  }
  if (Object.hasOwn(sections, 'shiftTime') && !shiftRange(sections.shiftTime)) {
    administrative.push(frameworkFinding('Shift time', '', 'The shift start and end times are missing, inconsistent, or unclear.',
      'What were the recorded start and end times for this shift?'));
  }
  if (sections.skillTime) {
    const shift = shiftRange(sections.shiftTime);
    const skillRange = shiftRange(sections.skillTime);
    if (!skillRange || (shift && shift.end >= shift.start && skillRange.end >= skillRange.start &&
        (skillRange.start < shift.start || skillRange.end > shift.end))) {
      administrative.push(frameworkFinding('Skill-building time', '', 'The recorded skill-building time is unclear or falls outside the recorded shift.',
        'What skill-building start and end times belong to this shift?'));
    }
  }
  const signatureDates = (sections.signedDate ?? '').split('\n').map(value => value.trim()).filter(Boolean);
  const signedDates = signatureDates.map(frameworkDateKey).filter(Boolean);
  const signedBefore = dateKeys.length === 1 && dateKeys[0] && signedDates.some(date => date < dateKeys[0]);
  const unsigned = Object.hasOwn(sections, 'signature') && (missing.test(sections.signature.trim()) ||
    /^(?:unsigned|pending|not signed)$/i.test(sections.signature.trim()));
  const signer = sections.signature?.trim() ?? '';
  const name = sections.staffName?.trim() ?? '';
  const looksLikeName = value => /^[\p{L}][\p{L} .’'-]+\s+[\p{L}][\p{L} .’'-]+$/u.test(value);
  const mismatchedSigner = looksLikeName(name) && looksLikeName(signer) &&
    !/\b(?:signed|signature|initials|reviewed|see attached)\b/i.test(signer) && normalized(name) !== normalized(signer);
  const invalidSignedDate = Object.hasOwn(sections, 'signedDate') &&
    (!signatureDates.length || signatureDates.some(value => /^\d/.test(value) && !frameworkDateKey(value)));
  if (unsigned || signedBefore || mismatchedSigner || invalidSignedDate) administrative.push(frameworkFinding('Staff signature', '',
    'The staff signature is missing, its date is unclear or precedes the service date, or the signer differs from the documented staff name.',
    'Who signed the note, and when was it signed?'));
  return { content, administrative };
}

function auditFunctionalRecord(sections, services) {
  const results = [...services].map(service => ({ service, groups: frameworkService(sections, service) }));
  const { content, administrative } = frameworkIntegrity(sections);
  if (content.length) results.push({ service: 'integrity', groups: [{ title: 'Documentation integrity', findings: content }] });
  if (administrative.length) results.push({ service: 'administrative', groups: [{ title: 'Administrative review', findings: administrative }] });
  return results;
}

function splitManualShifts(raw) {
  const records = [];
  let lines = [];
  let headers = new Map();
  let body = false;
  let reference = '';
  const marker = /^\s*(?:shift\s+#?\d+|(?:note|record)\s+#\d+)(?:\s*[:–—-].*)?\s*$/i;
  const source = raw.split(/\r?\n/);
  for (const [index, line] of source.entries()) {
    const clean = line.trim();
    const heading = noteHeading(clean);
    const inlineValue = heading ? clean.replace(heading[1], '').replace(/^\s*:\s*/, '').trim() : '';
    const key = heading?.[0];
    const header = ['member', 'serviceDate', 'shiftTime'].includes(key);
    const next = source[index + 1]?.trim() ?? '';
    const nextIsHeaderValue = (key === 'serviceDate' && frameworkDateKey(next)) || (key === 'shiftTime' && shiftRange(next));
    const value = inlineValue || (nextIsHeaderValue ? next : '');
    const nextReference = /^(?:Note (?:ID|number|#)|Report ID|Record ID)\s*[:\t]\s*(\S.+)$/i.exec(clean)?.[1];
    const prior = headers.get(key);
    const differentHeader = header && prior && value && prior !== value &&
      !(key === 'serviceDate' && frameworkDateKey(value) && frameworkDateKey(value) === frameworkDateKey(prior));
    if ((marker.test(clean) && lines.some(line => line.trim())) ||
        (body && (differentHeader || (reference && nextReference && reference !== nextReference)))) {
      records.push(lines.join('\n'));
      lines = [];
      headers = new Map();
      reference = '';
      body = false;
    }
    if (header && value) headers.set(key, value);
    if (nextReference) reference = nextReference;
    if (['respite', 'skills', 'general'].includes(key) || (!heading && clean && !marker.test(clean))) body = true;
    if (!marker.test(clean)) lines.push(line);
  }
  if (lines.some(line => line.trim())) records.push(lines.join('\n'));
  return records;
}

function auditManualRecords(raw, selectedService) {
  const shifts = splitManualShifts(raw);
  return shifts.flatMap((text, index) => {
    const sections = splitNote(text);
    const services = ['respite', 'skills', 'general'].filter(key => Object.hasOwn(sections, key));
    if (!services.length) {
      sections[selectedService] = sections.preamble ?? '';
      services.push(selectedService);
    }
    const results = auditFunctionalRecord(sections, frameworkServicesForShift(sections, services));
    return results.flatMap(result => result.groups.map(group => {
      const service = { respite: 'Respite', skills: 'Skill building', general: 'General Summary',
        integrity: 'Documentation integrity', administrative: 'Administrative review' }[result.service];
      const heading = shifts.length > 1 ? 'Shift ' + (index + 1) +
        (sections.serviceDate ? ' · ' + sections.serviceDate.split('\n')[0] : '') + ' · ' : '';
      const label = group.activityName || group.title;
      const title = heading + (results.length > 1 ? service + ' · ' : '') + label;
      return { ...group, title, activityName: title };
    }));
  });
}
