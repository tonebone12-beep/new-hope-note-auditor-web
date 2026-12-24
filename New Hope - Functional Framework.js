'use strict';

const frameworkStatusLabels = { found: 'Supported', review: 'Needs clarification', skip: 'Not applicable' };

// The framework runs in the browser for both entry points. Patterns identify actors,
// actions and tasks within evidence units. They do not determine service eligibility.
const frameworkPeerConversation = /\b(?:(?:talk(?:ed|ing)?|spoke|speak(?:ing)?|chatt?ed|chatt?ing|start(?:ed|ing)? (?:a |the )?conversation|had (?:a |the )?conversation) (?:with|to)|(?:conversed|engaged in conversation|carried on (?:a |the )?conversation) with|(?:discussed|exchanged) [^.!?;]{1,60} with)\s+(?:(?:a|the|another|their|his|her|two)\s+)?(?:peers?|another (?:member|youth)|members?)\b/i;
const frameworkTopics = [
  ['vehicle cleaning', /\b(?:vehicle (?:cleaning|cleanup)|car (?:cleaning|cleanup|wash)|(?:clean\w*|wash\w*|vacuum\w*)\s+(?:(?:a|the|their|his|her)\s+)?(?:car|vehicle|van)|(?:car|vehicle|van)\s+(?:interior|seats?|mats?|windows?))\b/i],
  ['taking out trash', /\b(?:trash|garbage|litter|rubbish)\b/i],
  ['cleaning the table', /\b(?:table cleanup|(?:wipe|wip\w+|clean\w*|clear\w*)[^.!?;]{0,24}\b(?:table|eating area|counter))\b/i],
  ['washing dishes', /\b(?:dish[ -]?washing|(?:wash\w*|rins\w*|scrubb\w*|dry\w*|return\w*|put(?:t(?:ing)?)? away)\s+(?:(?:an?|one|two|three|the|used|dirty|their)\s+)*(?:dishes|plates?|utensils))\b/i],
  ['floor cleaning', /\b(?:swept|sweep\w*|vacuum\w*|floor clean\w*)\b/i],
  ['household organization', /\b(?:closet|bed-making|making (?:the|their|his|her) bed|(?:fitted|tucked)\s+[^.!?;]{0,24}sheets?|organiz\w* (?:their |the )?(?:bedroom|belongings)|belongings (?:list|checklist))\b/i],
  ['loading the washer', /\b(?:(?:load\w*|plac\w*|put)\b[^.!?;]{0,45}\b(?:washer|washing machine)|(?:washer|washing machine)[ -]loading)\b/i],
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
  ['sharing materials', /\b(?:sharing skills?|shar(?:e[ds]?|ing)\b[^.!?;]{0,35}\b(?:legos?|logos|building blocks?|materials|pieces|toys)|(?:legos?|logos|building blocks?|materials|pieces|toys)\b[^.!?;]{0,35}\bsharing)\b/i],
  ['turn-taking', /\b(?:turn[- ]taking|tak(?:e|ing) turns|took turns|(?:ask\w*|wait\w*)[^.!?;]{0,18}\b(?:for (?:a |their |his |her )?turn|until (?:the |a )?peer finished))\b/i],
  ['conversation and peer interaction', /\b(?:conversation|greet\w* (?:the |a )?peers?|asked (?:a |the )?peer to join|invit\w* (?:a |the )?(?:peer|another member)|introduc\w* (?:self|himself|herself|themselves)|respectful communication|communication skills?)\b/i],
  ['conversation and peer interaction', frameworkPeerConversation],
  ['boundaries and consent', /\b(?:personal boundaries|personal space|ask\w* (?:first |a peer )?before borrow\w*|asking permission|peer['’]s refusal)\b/i],
  ['choice-making', /\b(?:choice[- ]making|decision[- ]making|(?:chose|selected|choosing)\b[^.!?;]{0,35}\b(?:from|between) (?:two|three|the) (?:options|programs|activities))\b/i],
  ['problem-solving', /\b(?:problem[- ]solving|find\w* (?:the |a )?missing item|asking for help|requested help locating)\b/i],
  ['coping with a positive memory', /\bpositive[- ]memor(?:y|ies)\b/i],
  ['breathing to regulate emotions', /\b(?:star breathing|breathing technique|deep breathing)\b/i],
  ['five-senses coping technique', /\b(?:five|5)[ -]senses(?: technique| exercise| strategy)?\b|\b5[- ]4[- ]3[- ]2[- ]1\b/i],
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
const frameworkPlan = /^(?:goal\b|(?:written|authorized|treatment|service plan) goal\b)|\b(?:will (?:practice|work on|continue|learn)|plan(?:s|ned)? to|would like to|is expected to|proposed for|scheduled for|next (?:shift|session|visit)|in the future)\b/i;
const frameworkPurposePhrase = /\bto\s+(?:practice|develop|improve|work on)\s+/i;
const frameworkPurposeActivity = /\b(?:DSPs?|staff|writer|coach|mentor|member|youth|client|I|we|he|she|they)(?:\s+(?:and|with)\s+(?:the\s+)?(?:DSP|staff|writer|coach|mentor|member|youth|client))*\s+(?:(?:then|also|both|together|today|later)\s+)*(?:went|walked|traveled|visited|met|took (?:the )?(?:member|youth|client|them|him|her)|brought (?:the )?(?:member|youth|client|them|him|her)|held|conducted|led|completed|attempted|started|began|did|played|used|worked|participated|engaged|practiced)\b(?!\s+not\b)/i;
const frameworkCompletedActivity = /\b(?:activity|exercise|session|game)\b[^.!?;]{0,45}\b(?:was|were) (?:held|conducted|started|completed|attempted|played)\b/i;
const frameworkProposedActivity = /\b(?:will|would|may|might)\s+(?:go|visit|meet|attend|lead|start|play|use|hold|run|practice|develop|improve|work)\b|\b(?:planned|scheduled|intended|hoped|wanted|proposed|suggested|discussed)\b/i;
const frameworkVague = /^\s*(?:(?:the )?(?:member|youth|client|he|she|they)\s+)?(?:(?:was|were|stayed|seemed|remained|appeared)\s+)?(?:cooperative|engaged|fine|good|happy|did well|had a good day|participated|participated appropriately)(?:\s+(?:during|throughout|in|for)\b[^.!?;]*)?[.!?]?\s*$/i;
const frameworkPastAction = /\b(?:member|youth|client|he|she|they)\s+(?:(?:also|then|later|initially|independently|with (?:staff )?(?:help|support))\s+)*(?:asked|answered|said|stated|requested|selected|chose|gathered|found|located|handed|placed|put|packed|picked up|took out|took the|took a turn|took turns|waited|shared|invited|greeted|started a conversation|introduced|listened to|followed|responded by|used|recalled|read|wrote|drew|checked|washed|rinsed|scrubbed|dried|brushed|folded|loaded|unloaded|swept|vacuumed|cleaned|wiped|cleared|disposed of|cooked|made|prepared|measured|mixed|poured|stirred|set|moved|finished|completed|attempted|tried|declined|refused|stopped|left|did not (?:want to |finish|complete|participate|join)|could not|was unable to|needed help|became upset|grabbed|returned|slept|woke|was asleep|was awake|buckled|fastened|ate|drank|rode|walked|sat|went|watched|played)\b/i;
const frameworkResult = /\b(?:completed|finished|partially|attempted|tried|declined|refused|stopped|left (?:the rest|[^.!?;]{0,30} unfinished)|did not (?:finish|complete|participate|join)|could not|was unable to|needed help|returned to)\b/i;
const frameworkDiscreteStep = /\b(?:answered|gathered|found|located|handed|placed|put|packed|picked up|took out|took a turn|waited|shared|invited|selected|chose|checked|washed|rinsed|scrubbed|dried|brushed|folded|loaded|unloaded|swept|vacuumed|cleaned|wiped|cleared|disposed of|measured|mixed|poured|stirred|wrote|set|recalled)\b/i;
const frameworkStacked = /\b(?:member|youth|client|he|she|they)\s+(?:(?:also|then|independently)\s+)*stacked\s+(?:\d+|one|two|three|four|five|the cups|cups)\b/i;
const frameworkUnlinkedLeisure = /\b(?:played\s+(?:with\s+)?(?:cards|Legos?|peers|on (?:the |a )?playground|soccer|basketball|(?:a |the )?(?:board |video )?game)|watched\s+(?:a |the )?(?:movie|show|television|TV))\b/i;
const frameworkTeaching = /\b(?:DSPs?|staff|writer|coach|mentor|I)\s+(?:(?:then|also|directly|first|physically)\s+)*(?:read (?:[^.!?;]{0,32}\s)?(?:questions?|directions?|instructions?|steps?)\s+(?:out loud|aloud)|pointed (?:to|at|out)|broke (?:[^.!?;]{0,40}) into steps|asked (?:the )?(?:member|youth|client|them|him|her)\s+(?:to|how|what|which|where|when)|showed (?:the )?(?:member|youth|client|them|him|her)\b|practiced [^.!?;]{1,35} with (?:the )?(?:member|youth|client)|set up (?:a |the )?(?:checklist|visual schedule)|placed (?:[^.!?;]{0,28}) within reach|held (?:[^.!?;]{0,28}) steady|handed (?:the )?(?:member|youth|client) (?:a |the )?(?:checklist|visual|picture card)|role[- ]played|coached|taught)\b/i;
const frameworkRespiteSupport = /\b(?:DSPs?|staff|writer|coach|I)\s+(?:(?:then|also|regularly|periodically)\s+)*(?:checked (?:in on |on |that |whether |for |(?:the )?(?:member|client|youth|seat ?belt|room|doors?))|kept (?:an eye on|watch)|stayed with|remained with|sat with|stood nearby|watched (?:over|(?:the )?(?:member|client|youth)|them|him|her)|escorted|accompanied|transported|drove|picked (?:up|the member up)|dropped (?:off|the member off)|secured|fastened|helped|assisted|monitored|supervised|(?:completed|conducted|performed|made|provided)\s+(?:(?:regular|hourly|safety|overnight|sleep|bed)\s+)*checks)\b|\b(?:safety|overnight|sleep|bed) checks (?:were )?(?:completed|performed|made|conducted)\b/i;
const frameworkIndependent = /\b(?:member|youth|client|he|she|they)\b[^.!?;]{0,65}\b(?:independently|without (?:staff )?(?:assistance|help|prompts?|cues?))\b/i;
const frameworkSupportMethod = /\b(?:verbal|visual|written|gestural|physical|hands[- ]on|partial|full|minimal|moderate|maximal)\s+(?:prompts?|cues?|reminders?|instructions?|assistance|guidance|support|help)|\b(?:one|two|three|four|\d+)\s+(?:prompts?|reminders?|cues?)\b|\b(?:hand[- ]over[- ]hand|with (?:a |the )?(?:visual checklist|picture card|written steps)|pointed (?:to|at)|read\b[^.!?;]{0,55}\b(?:aloud|out loud))\b/i;
const frameworkPractical = /\b(?:DSPs?|staff|writer|coach|mentor|I)\s+(?:(?:then|also|first|safely)\s+)*(?:(?:provided|supplied|gathered|set out|put out|brought|handed|gave|laid out|placed|measured|opened|held|supported|prepared|completed)\b[^.!?;]{0,45}\b(?:ingredients|materials|supplies|equipment|tools|soap|towels|cups|plates|utensils|seam|(?:first|last|remaining) (?:step|part))|(?:handled|operated|turned on|turned off|opened|removed|took|put|lifted|moved)\b[^.!?;]{0,55}\b(?:oven|stove|microwave|hot (?:tray|pan|pot|equipment)|baking tray)|(?:took over|finished|completed|did)\s+(?:the |a )?(?:remaining |first |last |rest of the )?(?:part|step|rinsing|drying|wiping|washing))\b/i;
const frameworkSafetyHandling = /\b(?:oven|stove|microwave|hot (?:tray|pan|pot|equipment)|baking tray)\b/i;
const frameworkGreetingStaff = /\b(?:greeted|said (?:hello|hi) to|waved to)\s+(?:the )?(?:DSP|staff|writer|coach|mentor)\b/i;
const frameworkHistoryLead = /\b(?:used to|had previously|prior (?:session|shift|visit)|previous(?:ly| session| shift| visit)|last (?:session|shift|visit|week)|yesterday|earlier on (?:a |another )?different (?:shift|day))\b/i;
const frameworkHouseholdStep = /^(?:washing dishes|cleaning the table|taking out trash)$/;
const frameworkLaundryStep = /^(?:laundry|loading the washer|choosing washer settings|transferring laundry|folding laundry|putting away laundry)$/;
const frameworkVehicleStep = /^(?:vehicle cleaning|floor cleaning|taking out trash)$/;
const frameworkRoutineTransition = /\b(?:different|new|next|second|another|separate) (?:activity|skill|task)\b|\b(?:later|afterward|subsequently)\b[^.!?;]{0,22}\b(?:DSP|staff)\b/i;
const frameworkCopingStep = /^(?:five-senses coping technique|coping with a positive memory|breathing to regulate emotions|self-regulation)$/;
const frameworkPassiveHelp = /\b(?:prompted|guided|reminded|shown|instructed)\s+by\s+(?:the )?(?:DSP|staff|writer|coach|mentor)\b|(?<!\b(?:no|without)\s+)\b(?:direction|instruction|guidance|prompts?|reminders?)\s+from\s+(?:the )?(?:DSP|staff|writer|coach|mentor)\b|\b(?:after|with|following)\s+(?:the )?(?:DSP|staff|writer|coach|mentor)(?:['’]s)?\s+(?:prompting|prompts?|cues?|reminders?)\b/i;
const frameworkHandsOnHelp = /\b(?:DSPs?|staff|writer|coach|mentor|I)\s+(?:and\s+(?:the )?(?:member|youth|client)\s+)?(?:(?:then|also|first)\s+)*(?:held\s+\S+|(?:rinsed|washed|dried|wiped|chopped|cut|folded)\s+\S+)|\b(?:ingredients|materials|supplies|equipment|tools|soap|towels|cups|plates|utensils)\s+(?:were |was )?(?:provided|supplied|set out|handed out)\s+by (?:the )?(?:DSP|staff|writer|coach|mentor)\b/i;
const frameworkSpokenCue = /\b(?:DSP|staff|writer|coach|mentor|I)\s+(?:(?:then|also)\s+)*(?:asked|told|reminded)\s+(?:the )?(?:member|youth|client|them|him|her)\s+to\s+\S+/i;
const frameworkSequentialGuidance = /\bstep[- ]by[- ]step (?:guidance|instructions?|directions?|prompts?|cues?|assistance|support|help|coaching)\b|\b(?:guid(?:ed|ing)|walk(?:ed|ing))\b[^.!?;]{0,75}\b(?:step[- ]by[- ]step|one step at a time|through each step)\b|\b(?:walked|took|went through) (?:the |each )?(?:member|youth|client|them|him|her)?\s*(?:through )?each step\b/i;
const frameworkConcreteAbility = /\b(?:member|youth|client|he|she|they)\s+(?:(?:then|also|finally|independently)\s+)*(?:(?:was|were) able to|managed to)\s+(?:answer|choose|select|gather|find|put|pack|pick up|take (?:out|a turn)|throw away|dispose of|remove|empty|wait|share|invite|talk|speak|discuss|use|recall|name|identify|count|read|write|draw|wash|rinse|scrub|dry|brush|fold|load|sweep|vacuum|clean|wipe|clear|shower|cook|prepare|measure|mix|pour|stack|complete|finish|resume|return|rejoin|calm down)\b/i;
const frameworkNoService = [
  /^(?:(?:today['’]s |the |this |scheduled )?(?:(?:respite|skill[- ]building|behavior coaching|mentoring) )?(?:session|visit|shift|appointment|services?) (?:was |were |is |got )?(?:cancell?ed|not (?:provided|delivered|rendered))|cancell?ed (?:session|visit|appointment|services?))\b/i,
  /^(?:respite|skill[- ]building|behavior coaching|mentoring) (?:was |were )?(?:cancell?ed|not (?:provided|delivered|rendered))\b/i,
  /^(?:the )?(?:guardian|caregiver|DSP|staff|member|family) cancell?ed (?:the |today['’]s |this )?(?:(?:respite|skill[- ]building|behavior coaching|mentoring) )?(?:session|visit|shift|appointment|services?)\b/i,
  /^no (?:(?:direct|respite|skill[- ]building|behavior coaching|mentoring) )?(?:services?|session|visit)(?: was| were)? (?:provided|delivered|rendered|performed|took place|occurred)\b/i,
  /^(?:(?:the )?(?:member|youth|client|session|visit|appointment) (?:was (?:a )?)?)?no[- ]show\b|^(?:the )?(?:member|youth|client) did not (?:show(?: up)?\b|(?:attend|arrive for) (?:the |this |today['’]s )?(?:session|visit|appointment)\b)/i,
  /^(?:the )?(?:DSP|staff(?: member)?|coach|mentor|worker|provider|I)\b[^.!?;]{0,70}\b(?:(?:unable|not able) to|could(?: not|n['’]t)|did not) (?:attend|make|come to|arrive for)(?:\s+(?:(?:the|this|today['’]s|their)\s+)?(?:scheduled\s+)?(?:session|visit|shift|appointment)\b|(?=\s*(?:[.!?]|$|due\b|because\b)))/i
];

function frameworkActionText(text) {
  // Interpret common narrative typos without altering the evidence shown to staff.
  const spelling = { cleand: 'cleaned', washhed: 'washed', whiped: 'wiped', promted: 'prompted', promps: 'prompts',
    demostrated: 'demonstrated', demonstated: 'demonstrated', assited: 'assisted' };
  return text.replace(/\b(?:cleand|washhed|whiped|promted|promps|demostrated|demonstated|assited)\b/gi,
    word => spelling[word.toLowerCase()])
    .replace(/\b((?:member|youth|client|he|she|they)\s+(?:then\s+)?)(wash|wipe|fold)(?=\s+(?:the|a|an|his|her|their|one|two)\b)/gi,
      (_match, subject, action) => subject + action.toLowerCase().replace(/e?$/, 'ed'));
}

function frameworkSentences(text = '') {
  const blocks = text.split(/\r?\n(?=\s*(?:DSP (?:intervention|support)|staff (?:intervention|support|teaching)|(?:observed )?(?:member )?(?:response|reaction|outcome)|(?:session )?outcome|support level)\s*[:–—-])/i);
  return blocks.flatMap(block => Array.from(frameworkSegmenter.segment(block.replace(/\s*\n\s*/g, ' ').trim()),
    part => part.segment.trim())).flatMap(sentence => sentence.split(/(?<=;)\s+|(?<=,)\s+(?=(?:(?:but|and)\s+)?(?:today|this (?:session|shift)|during this (?:session|shift))\b)/i)).filter(Boolean);
}

function frameworkSource(sentence) {
  if (frameworkReport.test(sentence) || outsideSessionReport.test(sentence)) return 'reported';
  if (frameworkHistory.test(sentence) || (frameworkHistoryLead.test(sentence) &&
      !/\b(?:today|this session|this shift|during the current activity|now)\b/i.test(sentence))) return 'historical';
  if (frameworkPlan.test(sentence)) return 'planned';
  const purpose = frameworkPurposePhrase.exec(sentence);
  if (purpose) {
    const lead = sentence.slice(0, purpose.index);
    if (frameworkProposedActivity.test(lead) && !frameworkPurposeActivity.test(lead)) return 'planned';
  }
  return 'delivered';
}

function frameworkTopicsFor(text, service) {
  const matches = [...new Set(frameworkTopics.filter(([, pattern, respiteOnly]) =>
    (!respiteOnly || service === 'respite') && pattern.test(text)).map(([name]) => name))];
  const specificHygiene = matches.some(name => /handwashing|toothbrushing|shower/.test(name));
  const specificLaundry = matches.some(name => /washer|transferring laundry|folding laundry|putting away laundry/.test(name));
  return matches.filter(name => !(name === 'personal hygiene' && specificHygiene) && !(name === 'laundry' && specificLaundry));
}

function frameworkPracticePurpose(text) {
  const marker = frameworkPurposePhrase.exec(text);
  if (!marker) return null;
  const lead = text.slice(0, marker.index).trim();
  const purposeAndRest = text.slice(marker.index + marker[0].length);
  const nextAction = lead
    ? /,?\s+(?:and(?: then)?|then|but|while|where)\s+(?=(?:the )?(?:DSP|staff|member|youth|client|he|she|they)\b)/i.exec(purposeAndRest)
    : /,\s*(?=(?:the )?(?:DSP|staff|member|youth|client|he|she|they)\b)/i.exec(purposeAndRest);
  const purpose = nextAction ? purposeAndRest.slice(0, nextAction.index) : purposeAndRest;
  const trailingAction = nextAction ? purposeAndRest.slice(nextAction.index + nextAction[0].length) : '';
  const activity = lead || trailingAction;
  const skill = purpose.split(/\s+(?:through|using|by|during)\b/i, 1)[0];
  const topics = /^sharing(?: with (?:a peer|peers))?[.!?]?$/i.test(skill.trim()) ? ['sharing materials'] : frameworkTopicsFor(skill, 'skills');
  const specific = topics.length || describedSkill.test(skill) || referenceSkillPattern.test(skill) || /\bfine[- ]motor (?:skills?|control)\b/i.test(skill);
  const observed = frameworkMemberEvidence(activity, true) && !/\b(?:asked|said|stated|requested|wanted|intended|declined|refused)\s*$/i.test(activity);
  // Asking the member to perform the skill is itself a documented instruction.
  const cue = Boolean(lead && frameworkSpokenCue.test(lead + ' ' + marker[0] + skill));
  const occurred = frameworkPurposeActivity.test(activity) || frameworkCompletedActivity.test(activity) || observed ||
    frameworkTeachingEvidence(activity) || cue;
  return {
    action: cue ? text : [lead, trailingAction].filter(Boolean).join(', '),
    topics: specific && occurred ? topics : [],
    documented: Boolean(specific && occurred)
  };
}

function frameworkExcerpt(candidates) {
  return candidates.filter(Boolean).reduce((shortest, text) => !shortest || text.length < shortest.length ? text : shortest, '');
}

function frameworkFinding(label, quote, feedback, question) {
  return criterion(label, quote, feedback, question);
}

function frameworkQuestion(question, documented) {
  if (!documented) return question;
  const excerpt = documented.length > 160 ? documented.slice(0, 157).replace(/\s+\S*$/, '') + '…' : documented;
  return 'You documented “' + excerpt + '”' + (/[.!?…]$/.test(excerpt) ? ' ' : '. ') + question;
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
      conjoinedModeling.test(action) || passiveTeaching.test(action) || frameworkPassiveHelp.test(action) || frameworkSpokenCue.test(action) ||
      frameworkSequentialGuidance.test(action) &&
        /\b(?:DSP|staff|writer|coach|mentor|I)\s+(?:(?:then|also)\s+)*(?:gave|provided|guided|walked|took|went through)\b|\b(?:given|provided) by (?:the )?(?:DSP|staff|writer|coach|mentor)\b/i.test(action) ||
      /\b(?:DSP|staff|writer|coach|mentor)\s+(?:then\s+)?(?:assisted|helped)\s+(?:(?:the )?(?:member|youth|client)\s+)?(?:with|to|by)\s+\S+/i.test(action));
  if (namedStaffAction && !/\b(?:did not|never)\s+(?:teach|prompt|model|guide|assist|demonstrate)\b/i.test(text)) return text;
  return '';
}

function frameworkMemberConversation(text) {
  return [...text.matchAll(/\b(?:member|youth|client|he|she|they)\s+(?:(?:then|also|later|independently)\s+)*(?:(?:was|were) able to |managed to )?(?:talk(?:ed)?|spoke|speak|chat(?:ted)?|start(?:ed)?|had|have|converse[d]?|engage[d]?|carried|discuss(?:ed)?|exchange[d]?)\b/gi)]
    .some(match => frameworkPeerConversation.test(text.slice(match.index).split(/[.!?;]|\b(?:and|while)\s+(?:the )?(?:DSP|staff|coach)\b/i)[0]));
}

function frameworkMemberEvidence(text, contextual = false) {
  if (frameworkVague.test(text) || vagueReaction.test(text)) return '';
  const label = [...(text + '\n').matchAll(skillReactionLabel)].find(match => match.index === 0);
  const action = (label ? text.slice(label[0].trimEnd().length).trim() : text)
    .replace(/\b(member|youth|client)\s+and\s+(?:the )?(?:DSP|staff|writer|coach|mentor)\s+/i, '$1 ');
  if (frameworkVague.test(action) || vagueReaction.test(action) || missingReaction.test(action)) return '';
  const continuedAction = /\b(?:member|youth|client|he|she|they)\s+(?:engaged in|participated in)\s+[^.!?;]{0,80}?\band\s+([^.!?;]+)$/i.exec(action);
  if (frameworkPastAction.test(action) || frameworkConcreteAbility.test(action) || frameworkMemberConversation(action) ||
      frameworkStacked.test(action) || memberCleanup.test(action) || observedSkillStep.test(action) || observedHandwashing.test(action) ||
      (continuedAction && !frameworkStaff.test(continuedAction[1]) && frameworkPastAction.test('Member ' + continuedAction[1])) ||
      (label && contextual && !frameworkStaff.test(action) &&
        /^(?:(?:partially|independently|only)\s+)?(?:completed|finished|attempted|declined|refused|washed|rinsed|answered|waited|used|gathered|could not|was unable to)\b/i.test(action))) {
    return text;
  }
  return '';
}

function frameworkStaffEvidence(text) {
  const explicitInstruction = /\b(?:modeled|modelled|demonstrated|showed|taught|coached|prompted|instructed|explained|visual cue|verbal cue|read aloud)\b/i.test(text);
  const shared = text.replace(/\b(?:member|youth|client)\s+and\s+((?:the )?(?:DSP|staff|writer|coach|mentor))\s+/i, '$1 and the member ');
  const practical = frameworkPractical.test(text) || frameworkHandsOnHelp.test(shared);
  if (practical && !explicitInstruction && !/\b(?:never|did not)\b/i.test(text)) return 'practical assistance';
  if (frameworkTeachingEvidence(text)) return 'instruction';
  if (frameworkRespiteSupport.test(text)) return 'supervision or safety monitoring';
  return '';
}

function frameworkConnectRelatedSteps(frames) {
  const topics = new Set(frames.flatMap(frame => frame.topics));
  const household = [...topics].filter(topic => frameworkHouseholdStep.test(topic));
  const householdFrames = frames.filter(frame => frame.topics.some(topic => frameworkHouseholdStep.test(topic)));
  const householdInterventions = householdFrames.filter(frame => frameworkStaffEvidence(frame.analysis));
  const householdReset = householdFrames.slice(1).some(frame => frameworkRoutineTransition.test(frame.analysis));
  const sharedHousehold = household.length > 1 && !householdReset &&
    (householdFrames.some(frame => frame.topics.filter(topic => frameworkHouseholdStep.test(topic)).length > 1) ||
      householdInterventions.length === 1 ||
      frames.some(frame => frameworkStaffEvidence(frame.analysis) &&
        /\b(?:clean(?:ed|ing)? up|cleanup|clearing up)\s+(?:together|after (?:a |the )?(?:meal|snack|lunch|dinner))\b/i.test(frame.analysis)));
  const coping = [...topics].filter(topic => frameworkCopingStep.test(topic) && topic !== 'self-regulation');
  const connectedCoping = coping.length === 1 &&
    [...topics].every(topic => frameworkCopingStep.test(topic)) &&
    frames.some(frame => staffSuggestedBreak.test(frame.text)) &&
    !frames.some(frame => frame.topics.includes(coping[0]) && frameworkRoutineTransition.test(frame.text));
  const connectedVehicle = topics.has('vehicle cleaning') && [...topics].every(topic => frameworkVehicleStep.test(topic)) &&
    !frames.some(frame => frameworkRoutineTransition.test(frame.analysis) && !frame.topics.includes('vehicle cleaning'));
  const connectedLaundry = topics.has('laundry') && [...topics].every(topic => frameworkLaundryStep.test(topic)) &&
    !frames.some(frame => frameworkRoutineTransition.test(frame.analysis));
  for (const frame of frames) {
    if (connectedLaundry && frame.topics.length) frame.topics = ['laundry'];
    if (connectedVehicle && frame.topics.length) frame.topics = ['vehicle cleaning'];
    if (sharedHousehold) frame.topics = [...new Set(frame.topics.map(topic =>
      frameworkHouseholdStep.test(topic) ? 'household cleanup' : topic))];
    if (topics.has('meal preparation') && frameworkSafetyHandling.test(frame.text) &&
        frameworkStaffEvidence(frame.analysis) === 'practical assistance' && !frameworkRoutineTransition.test(frame.text)) {
      frame.topics = [...new Set([...frame.topics.filter(topic => topic !== 'appliance safety'), 'meal preparation'])];
    }
    if (connectedCoping) frame.topics = [...new Set(frame.topics.map(topic =>
      topic === 'self-regulation' ? coping[0] : topic))];
    if (frame.topics.includes('self-regulation') && frame.topics.some(topic => topic !== 'self-regulation' && frameworkCopingStep.test(topic))) {
      frame.topics = frame.topics.filter(topic => topic !== 'self-regulation');
    }
  }
}

function frameworkResolveActor(text, previousActor) {
  const opening = text.replace(/^(?:(?:and |then |afterward[, ]+|later[, ]+|and then |and also )\s*)+/i, '');
  const staffSubject = /^(?:the )?(?:DSP|staff|writer|coach|mentor|I)\b/i.test(opening);
  const memberSubject = /^(?:the )?(?:member|youth|client)\b/i.test(opening);
  if (staffSubject || memberSubject) {
    const joint = /\b(?:with|and)\s+(?:the )?(?:member|youth|client)\b/i.test(opening);
    const mixed = staffSubject && (frameworkPastAction.test(opening) || joint);
    return { analysis: text, actor: mixed ? '' : staffSubject ? 'staff' : 'member' };
  }
  const pronoun = /^(?:he|she|they)\s+/i.test(opening);
  const action = pronoun ? opening.replace(/^(?:he|she|they)\s+/i, '') : opening;
  const asMember = 'Member ' + action;
  const asStaff = 'DSP ' + action;
  if (previousActor === 'member' && frameworkMemberEvidence(asMember, true)) {
    return { analysis: asMember, actor: 'member' };
  }
  if (previousActor === 'staff' && frameworkStaffEvidence(asStaff)) {
    return { analysis: asStaff, actor: 'staff' };
  }
  if (pronoun && frameworkMemberEvidence(asMember, true)) return { analysis: '', actor: '', unclear: true };
  const actor = frameworkPastAction.test(text) ? 'member' : frameworkStaffEvidence(text) ? 'staff' : previousActor;
  return { analysis: text, actor };
}

function frameworkSkillSentences(text) {
  return frameworkSentences(text).flatMap(line => {
    if (frameworkSource(line) !== 'delivered') return [line];
    const boundary = /\s+(?:and then|and|then|while|but)\s+(?=(?:the )?(?:DSP|staff|writer|coach|mentor|member|youth|client)\b)/i;
    const parts = line.split(boundary);
    if (parts.length !== 2) return [line];
    const [first, next] = parts.map(part => frameworkTopicsFor(frameworkActionText(part), 'skills'));
    const connected = first.some(topic => next.includes(topic)) ||
      [...first, ...next].every(topic => frameworkHouseholdStep.test(topic)) ||
      [...first, ...next].every(topic => frameworkLaundryStep.test(topic)) ||
      [...first, ...next].every(topic => frameworkCopingStep.test(topic)) ||
      [...first, ...next].every(topic => ['meal preparation', 'appliance safety'].includes(topic));
    return first.length && next.length && !connected ? parts : [line];
  });
}

function frameworkDeliveredFrames(sentences) {
  let previousActor = '';
  const frames = [];
  for (const line of sentences) {
    if (frameworkSource(line) !== 'delivered') {
      previousActor = '';
      continue;
    }
    const role = frameworkResolveActor(frameworkActionText(line), previousActor);
    frames.push({ text: line, ...role });
    previousActor = role.actor;
  }
  return frames;
}

function frameworkSplitActivities(entry) {
  const titleTopics = frameworkTopicsFor(entry.heading || '', 'skills');
  const frames = frameworkDeliveredFrames(frameworkSkillSentences(entry.text));
  for (const frame of frames) {
    const purpose = frameworkPracticePurpose(frame.analysis);
    // A stated purpose can establish the target. Other checkpoints use the
    // documented actions without the purpose clause.
    if (purpose) frame.analysis = purpose.action;
    frame.purpose = Boolean(purpose?.documented);
    const { analysis } = frame;
    const topics = purpose?.topics.length === 1 ? purpose.topics : frameworkTopicsFor(analysis, 'skills');
    const staff = frameworkStaffEvidence(analysis);
    const targetWork = frame.purpose || sessionSkillWork.test(analysis) || /\b(?:practiced|worked on|started working on)\b/i.test(analysis);
    const response = frameworkMemberEvidence(analysis, true);
    // A scene-setting sentence, incidental mention or unrelated leisure does not start a skill episode.
    frame.irrelevant = (frameworkUnlinkedLeisure.test(analysis) || frameworkGreetingStaff.test(analysis)) &&
      !topics.length && !staff && !targetWork;
    frame.practice = !frame.irrelevant && Boolean(response || targetWork || staff === 'instruction');
    frame.practical = staff === 'practical assistance';
    frame.topics = topics;
  }
  if (entry.heading) {
    const titleTopic = titleTopics.length === 1 ? titleTopics[0] : '';
    const possibleTopics = [...new Set(frames.filter(frame => frame.practice).flatMap(frame => frame.topics))];
    const topic = titleTopic || (possibleTopics.length === 1 ? possibleTopics[0] : '');
    // A named activity is the evidence unit, even when its steps span paragraphs.
    const scoped = frames.filter(frame => !frame.irrelevant && !frame.unclear && (!titleTopic || !frame.topics.length ||
      frame.topics.some(candidate => candidate === titleTopic ||
        frameworkCopingStep.test(titleTopic) && frameworkCopingStep.test(candidate) ||
        frameworkHouseholdStep.test(titleTopic) && frameworkHouseholdStep.test(candidate) ||
        titleTopic === 'laundry' && frameworkLaundryStep.test(candidate) ||
        titleTopic === 'vehicle cleaning' && frameworkVehicleStep.test(candidate) ||
        titleTopic === 'personal hygiene' && /^(?:handwashing|toothbrushing|shower routine)$/.test(candidate) ||
        titleTopic === 'meal preparation' && candidate === 'appliance safety')));
    const unclearActor = frames.filter(frame => frame.unclear).map(frame => frame.text);
    return { units: [{ topic, heading: entry.heading, label: entry.topic,
      lines: scoped.map(frame => frame.text), analysis: new Map(scoped.map(frame => [frame.text, frame.analysis])),
      purposes: new Set(scoped.filter(frame => frame.purpose).map(frame => frame.text)),
      peerParticipation: frameworkPeerParticipation(frames), unclearActor: unclearActor.length > 0 }], unlinked: [], unclearActor };
  }
  const activeTopics = new Set([...titleTopics, ...frames.filter(frame => frame.practice).flatMap(frame => frame.topics)]);
  const householdPractice = [...activeTopics].some(topic => frameworkHouseholdStep.test(topic));
  for (const frame of frames) {
    if (frame.practice) continue;
    const sharedPractical = frame.practical && (frame.topics.some(topic => activeTopics.has(topic) ||
      householdPractice && frameworkHouseholdStep.test(topic)) ||
      activeTopics.has('meal preparation') && frameworkSafetyHandling.test(frame.analysis));
    if (frame.practical && frame.topics.length && !sharedPractical && activeTopics.size) frame.irrelevant = true;
    if (!sharedPractical) frame.topics = [];
  }
  for (const [index, frame] of frames.entries()) {
    if (!staffSuggestedBreak.test(frame.analysis) || /\bto (?:the )?(?:guardian|parent|caregiver)\b/i.test(frame.analysis)) continue;
    const nearby = frames.slice(Math.max(0, index - 1), index + 2);
    if (!nearby.some(item => regulationContext.test(item.analysis))) continue;
    for (const item of nearby) {
      if (!item.topics.length && (item === frame || regulationContext.test(item.analysis) ||
          /\b(?:returned|came back|rejoined)\b[^.!?;]{0,35}\b(?:after|from) the break\b/i.test(item.analysis))) {
        item.topics = ['self-regulation'];
      }
    }
  }
  frameworkConnectRelatedSteps(frames);
  const targets = [...new Set(frames.filter(frame => frame.topics.length === 1).map(frame => frame.topics[0]))];
  const units = [];
  const unlinked = [];
  const unclearActor = [];
  let current;
  for (const frame of frames) {
    if (frame.irrelevant) continue;
    if (frame.unclear) {
      if (current) current.unclearActor = true;
      unclearActor.push(frame.text);
      continue;
    }
    if (frame.topics.length > 1) {
      if (frameworkStaffEvidence(frame.analysis) || frameworkMemberEvidence(frame.analysis, true)) unlinked.push(frame.text);
      current = undefined;
      continue;
    }
    const topic = frame.topics[0] || current?.topic || (targets.length === 1 ? targets[0] : '');
    if (!topic && targets.length > 1) {
      if (frameworkStaffEvidence(frame.analysis) || frameworkMemberEvidence(frame.analysis, true) ||
          frameworkSupportMethod.test(frame.analysis)) unlinked.push(frame.text);
      continue;
    }
    if (!current || topic !== current.topic) {
      current = { topic, frames: [] };
      units.push(current);
    }
    current.frames.push(frame);
  }
  if (!units.length && entry.text.trim() && !unlinked.length) units.push({ topic: '', frames: [] });
  const peerParticipation = units.length === 1 ? frameworkPeerParticipation(frames) : '';
  return {
    units: units.map(({ topic, frames: activityFrames, unclearActor: ambiguousActor }) => ({ topic, lines: activityFrames.map(frame => frame.text),
      analysis: new Map(activityFrames.map(frame => [frame.text, frame.analysis])),
      purposes: new Set(activityFrames.filter(frame => frame.purpose).map(frame => frame.text)),
      peerParticipation, unclearActor: ambiguousActor || (units.length === 1 && unclearActor.length > 0), label: topic })),
    unlinked, unclearActor
  };
}

function frameworkPeerParticipation(frames) {
  return frameworkExcerpt(frames.filter(frame => frame.irrelevant &&
    /\b(?:with peers|with (?:a |the )?peer|played with another member)\b/i.test(frame.text)).map(frame => frame.text));
}

function frameworkBreakEvidence(lines, topic) {
  const returnedToPractice = frameworkCopingStep.test(topic) && lines.some(line =>
    /\b(?:returned|came back|rejoined|resumed)\b[^.!?;]{0,50}\b(?:activity|exercise|practice|(?:after|from) the break)\b/i.test(line));
  if (!returnedToPractice && !lines.some(line => regulationContext.test(line))) return '';
  return frameworkExcerpt(lines.filter(line => staffSuggestedBreak.test(line) &&
    !/\bto (?:the )?(?:guardian|parent|caregiver)\b/i.test(line)));
}

function frameworkSkillFindings(unit, sections) {
  const { topic, heading = '', lines } = unit;
  const analysis = line => unit.analysis.get(line) ?? line;
  const narrative = lines.join(' ');
  if (placeholderText.test(narrative)) {
    return [frameworkFinding('Placeholder text', '', 'This activity contains placeholder text.',
      'Is this a test entry, or what skill-building activity actually occurred?')];
  }
  const namedTarget = heading && (lines.length || unit.peerParticipation) && !/\b(?:watching (?:a |the )?movie|TV|television|recreational activity|board game)\b/i.test(heading)
    ? heading : '';
  const target = namedTarget || frameworkExcerpt(lines.filter(line => {
    if (unit.purposes.has(line)) return true;
    const action = analysis(line);
    if (sessionMemoryOrSharing.test(action)) return sessionSkillWork.test(action) || Boolean(frameworkTeachingEvidence(action)) ||
      /\b(?:member|youth|client)\s+(?:then\s+)?recalled (?:a|the) positive[- ]memory\b/i.test(action);
    return Boolean((frameworkTopicsFor(action, 'skills').length || describedSkill.test(action) || referenceSkillPattern.test(action)) &&
      (frameworkMemberEvidence(action) || frameworkStaffEvidence(action) || referenceSkillContext.test(action) ||
        memberCleanup.test(action) || observedHandwashing.test(action))) ||
      (/\b(?:targeted|practiced|worked on)\b/i.test(action) &&
        /\b(?:skill|sequenc\w*|sort\w*|match\w*|organiz\w*|coping|self[- ]regulat\w*)\b/i.test(action));
  }));
  const regulationBreak = frameworkBreakEvidence(lines, topic);
  const instruction = frameworkExcerpt(lines.filter(line => frameworkStaffEvidence(analysis(line)) === 'instruction'));
  const teaching = instruction || regulationBreak;
  const practical = frameworkExcerpt(lines.filter(line => frameworkStaffEvidence(analysis(line)) === 'practical assistance'));
  const monitoring = frameworkExcerpt(lines.filter(line => frameworkStaffEvidence(analysis(line)) === 'supervision or safety monitoring'));
  const staffAction = teaching || practical;
  const reminder = frameworkExcerpt(lines.filter(line => frameworkMemberEvidence(analysis(line), true) &&
    /\b(?:after|with|following|received|needed)\s+(?:(?:a|one|two|three|\d+)\s+)?(?:(?:verbal|visual|staff)\s+)?(?:reminders?|cues?|prompts?|prompting)\b/i.test(analysis(line))));
  const describedMethod = lines.filter(line => frameworkTeachingEvidence(analysis(line)) &&
    (/\b(?:demonstrated|modeled|modelled|showed|shown)\b/i.test(analysis(line)) || frameworkSpokenCue.test(analysis(line)) ||
      frameworkSequentialGuidance.test(analysis(line))));
  const support = frameworkExcerpt([...describedMethod, ...lines.filter(line =>
    ((frameworkStaff.test(analysis(line)) || frameworkMemberEvidence(analysis(line)) || Boolean(teaching) || /^support level\s*:/i.test(line)) &&
      (frameworkSupportMethod.test(analysis(line)) || frameworkSequentialGuidance.test(analysis(line))) &&
      !/\b(?:no|without)\s+(?:any\s+)?(?:verbal|visual|physical|step[- ]by[- ]step)\b/i.test(line)) ||
      (frameworkIndependent.test(analysis(line)) && (!unit.purposes.has(line) || frameworkTopicsFor(analysis(line), 'skills').length)) ||
      (frameworkMember.test(analysis(line)) &&
        (noAdditionalSupport.test(line) || /\bwithout (?:additional|further) (?:prompts?|cues?|assistance)\b/i.test(line))))]) ||
    regulationBreak || practical;
  const peerTarget = /\b(?:positive peer interaction|social skills|peer interaction|peer conversation|peer boundaries|sharing with peers|turn-taking with peers)\b/i.test(heading) ||
    /\b(?:peer|another member)\b/i.test(narrative) && /\b(?:sharing|turn-taking|conversation|boundaries)\b/i.test(topic);
  const casualPeerActivity = line => peerTarget && /\b(?:watched|played|went|sat)\b/i.test(line) &&
    !/\b(?:talk\w*|conversation|turn\w*|shar\w*|invit\w*|greet\w*|repl\w*|respond\w*|declin\w*|refus\w*|permission|space|boundar\w*)\b/i.test(line);
  const actions = lines.filter(line => {
    if (casualPeerActivity(line)) return false;
    const action = analysis(line).replace(frameworkUnlinkedLeisure, '').replace(
      /\b(?:greeted|said (?:hello|hi) to|waved to)\s+(?:the )?(?:DSP|staff|writer|coach|mentor),?\s+and\s+/i, '');
    if (frameworkGreetingStaff.test(action) && !/\b(?:then|afterward)\b/i.test(action)) return false;
    const regulated = Boolean(regulationBreak || frameworkCopingStep.test(topic));
    const relevantAction = frameworkTopicsFor(action, 'skills').length || frameworkDiscreteStep.test(action) ||
      frameworkResult.test(action) || frameworkStacked.test(action) || memberCleanup.test(action) ||
      observedHandwashing.test(action) || frameworkConcreteAbility.test(action) || frameworkMemberConversation(action) ||
      /\b(?:prepared|cooked|scrubbed|buckled|used)\b/i.test(action) ||
      regulated && /\b(?:took a break|returned|rejoined|resumed|came back|became upset|grabbed)\b/i.test(action);
    return relevantAction && (frameworkMemberEvidence(action, Boolean(topic || heading)) ||
      /\b(?:member|youth|client|he|she|they)\s+(?:(?:then|also)\s+)*(?:came back|rejoined|resumed|took a break|couldn['’]t)\b/i.test(action));
  });
  const specificExcerpt = candidates => frameworkExcerpt(candidates.filter(line => frameworkTopicsFor(line, 'skills').length &&
    /\b(?:member|youth|client)\b/i.test(line))) || frameworkExcerpt(candidates);
  const response = specificExcerpt(actions);
  const outcome = specificExcerpt(actions.filter(line =>
    frameworkResult.test(analysis(line)) || frameworkDiscreteStep.test(analysis(line)) || memberCleanup.test(analysis(line)) ||
    observedSkillStep.test(analysis(line)) || observedHandwashing.test(analysis(line)) || frameworkStacked.test(analysis(line)) ||
    frameworkConcreteAbility.test(analysis(line)) || frameworkMemberConversation(analysis(line)) ||
    /\b(?:prepared|cooked|rejoined|resumed|came back|returned (?:after|from)|couldn['’]t|used (?:the |a )?(?:five[- ]senses|positive memory|(?:star|deep) breathing))\b/i.test(analysis(line))));
  const jointMemory = !teaching && lines.some(line => /\bDSP and (?:the )?member (?:started|began)\b[^.!?;]{0,85}\bpositive[- ]memory\b/i.test(line));
  const context = topic ? ' during ' + topic : '';
  const findings = [
    frameworkFinding('Target skill', target, 'The entry does not clearly identify the functional skill addressed.',
      frameworkQuestion('What specific skill did the member work on in this activity?', response || staffAction)),
    frameworkFinding('Staff teaching or practice support', staffAction,
      jointMemory ? 'The DSP and member started the positive-memory activity together. The DSP’s teaching action is unclear.' :
        monitoring ? 'The note documents supervision or safety monitoring. It does not describe assistance with a skill step.' :
        'The entry does not clearly link a staff teaching action to this skill.',
      frameworkQuestion(jointMemory ? 'What did the DSP say, show, or ask the member to do during the positive-memory activity?' :
        reminder ? 'Who provided the prompting or cue, and what step did it support?' :
        !support ? 'What support, if any, did the DSP provide' + context + ' to help the member with their steps?' :
        'What, if anything, did the DSP do to guide the member' + context + '?', reminder || monitoring || response || target)),
    frameworkFinding('Observed member response', response, 'Participation or a general impression does not describe a concrete response.',
      outcome ? frameworkQuestion('What did the member actually do or say' + context + '?', staffAction || target) : ''),
    frameworkFinding('Support level', support, 'The type or amount of support for this skill is unclear.',
      staffAction ? frameworkQuestion('What type or amount of support did the member need' + context + ', or which step did they do independently?',
        staffAction || response || target) : ''),
    frameworkFinding('Session outcome', outcome, 'The entry does not say what the member attempted, completed, left unfinished, or declined.',
      frameworkQuestion(response ? 'What, if anything, did the member complete, leave unfinished, or decline after that response?' :
        'Which step did the member attempt, complete, leave unfinished, or decline' + context + '?', response || staffAction || target))
  ];
  if (!teaching && practical) findings[1].feedback = 'Documented support includes practical assistance.';
  if (support && support === regulationBreak) {
    findings[3].feedback = 'Support type: a staff-suggested break for self-regulation. Any stated duration describes the break.';
  }

  if (peerTarget) {
    if (unit.peerParticipation) findings.push({
      ...frameworkFinding('Peer participation', unit.peerParticipation),
      feedback: 'The note documents participation with peers.'
    });
    const peer = frameworkExcerpt(lines.filter(line => /\b(?:peer|another member|another youth)\b/i.test(line) &&
      frameworkMemberEvidence(analysis(line)) &&
      (frameworkMemberConversation(analysis(line)) || /\b(?:talk\w*|conversation|turn\w*|wait\w*|shar\w*|invit\w*|greet\w*|repl\w*|respond\w*|declin\w*|refus\w*|permission|space|boundar\w*)\b/i.test(line))));
    findings.push(frameworkFinding('Peer interaction', peer,
      'The note does not describe a concrete interaction with a peer.',
      outcome ? 'What did the member do or say in the interaction with a peer?' : ''));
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

function frameworkRespiteFindings(frames) {
  const evidence = predicate => frameworkExcerpt(frames.filter(frame => !frame.unclear && predicate(frame.analysis)).map(frame => frame.text));
  const activity = evidence(line => (frameworkMember.test(line) || frameworkStaff.test(line)) &&
    (frameworkTopicsFor(line, 'respite').length ||
      /\b(?:ate|played|walked|visited|rested|showered|transitioned|joined|received care|safety checks|provided respite)\b/i.test(line)));
  const recap = /\b(?:throughout (?:the |this )?(?:shift|session)|for the entire shift|all night)\b/i;
  const staffSupport = line => frameworkStaffEvidence(line) || staffAction.test(line) || passiveTeaching.test(line) ||
    /\b(?:DSP|staff)\s+(?:provided|maintained)\s+(?:general |ongoing |close |continuous )?(?:supervision|safety monitoring)\b|\b(?:supervision|monitoring) (?:was )?provided by (?:the )?(?:DSP|staff)\b/i.test(line);
  const support = evidence(line => recap.test(line) && staffSupport(line)) || evidence(staffSupport);
  const response = evidence(line => frameworkMemberEvidence(line) || frameworkMember.test(line) &&
    (overnightEvidence(line) || /\b(?:rested|remained asleep|stayed awake|showered|transitioned|joined|had (?:a |their )?(?:breakfast|lunch|dinner|snack)|was (?:transported|awake|asleep))\b/i.test(line)));
  const noDelivered = !frames.length;
  return [
    frameworkFinding('Activity or routine', activity, 'The note does not identify what respite activity, care, or routine actually occurred.',
      noDelivered ? 'What respite actually took place this shift, including what staff did and what staff observed?' :
        frameworkQuestion('What activity, routine, or respite service took place during this shift?', support || response)),
    frameworkFinding('Staff support', support, 'The note does not describe actual staff supervision, assistance, or safety monitoring.',
      noDelivered ? '' : frameworkQuestion('What did the DSP supervise, help with, or check during this shift?', activity || response)),
    frameworkFinding('Observable member response', response, 'The note does not describe an observable member action or status.',
      noDelivered ? '' : frameworkQuestion('What did the member do or say, or what status did staff observe during this shift?', support || activity))
  ];
}

function frameworkDeliveredService(sentences, service) {
  return sentences.some(line => {
    if (frameworkSource(line) !== 'delivered') return false;
    const cancellation = frameworkNoService.find(pattern => pattern.test(line));
    const action = frameworkActionText(cancellation ? line.replace(cancellation, '') : line);
    const staff = frameworkStaffEvidence(action);
    return /\b(?:respite|skill[- ]building|coaching|mentoring|services?) (?:was|were) (?:provided|delivered|rendered)\b/i.test(action) ||
      staff === 'instruction' || staff === 'practical assistance' || staff && service === 'respite' ||
      (frameworkMemberEvidence(action, true) || observedActivities.test(action) || sessionSkillWork.test(action)) &&
        (service === 'respite' || frameworkTopicsFor(action, service).length || frameworkConcreteAbility.test(action) || frameworkResult.test(action));
  });
}

function frameworkDurationMinutes(value) {
  const text = value.trim().replace(/^(?:total )?duration\s*[:=]?\s*/i, '').replace(/\s+\(?duration\)?$/i, '')
    .replace(/\bzero\b/gi, '0').trim().replace(/\.$/, '');
  if (/^PT(?:0+H)?(?:0+M)?(?:0+S)?$/i.test(text) && text.length > 2) return 0;
  const clock = /^(\d+):([0-5]\d)(?::([0-5]\d))?$/.exec(text);
  if (clock) return Number(clock[1]) * 60 + Number(clock[2]) + Number(clock[3] || 0) / 60;
  if (/^\d+(?:\.\d+)?$/.test(text)) return Number(text);
  const unit = /(\d+(?:\.\d+)?)\s*(hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)\b/gi;
  const parts = [...text.matchAll(unit)];
  if (!parts.length || text.replace(unit, '').replace(/\band\b|[\s,]/gi, '')) return null;
  return parts.reduce((minutes, [, number, scale]) => minutes + Number(number) *
    (/^h/i.test(scale) ? 60 : /^s/i.test(scale) ? 1 / 60 : 1), 0);
}

function frameworkRecordedTime(time = '', duration = '') {
  const timers = [];
  const durations = duration.split('\n').filter(line => line.trim()).map(frameworkDurationMinutes);
  const timeRows = time.split('\n').map(line => line.trim()).filter(Boolean);
  const stackedTimes = timeRows.length > 1 && timeRows.every(line => /^(?:\d{1,2}:[0-5]\d|midnight|noon)$/i.test(line));
  for (const line of timeRows) {
    const explicit = /\s*[,;]?\s*\(?\bduration\s*[:=]\s*([^)]*)\)?\s*$/i.exec(line);
    const value = (explicit ? line.slice(0, explicit.index).trim() : line);
    if (explicit) durations.push(frameworkDurationMinutes(explicit[1]));
    if (!value) continue;
    const minutes = stackedTimes ? null : frameworkDurationMinutes(value);
    if (minutes !== null) durations.push(minutes);
    else timers.push(value);
  }
  const range = shiftRange(timers.join('\n'));
  const amounts = durations.filter(value => value !== null);
  const rangeMinutes = range ? range.end - range.start + (range.end < range.start ? 1440 : 0) : null;
  if (rangeMinutes !== null) amounts.push(rangeMinutes);
  const hasZero = amounts.includes(0);
  if (hasZero && amounts.some(value => value > 0) || new Set(durations.filter(value => value !== null)).size > 1) {
    return { kind: 'conflict', range };
  }
  if (timers.length && !range || durations.includes(null) || (time || duration) && !amounts.length) return { kind: 'unclear', range };
  return { kind: hasZero ? 'zero' : amounts.length ? 'positive' : 'missing', range };
}

function frameworkCancellation(sections, service, timing) {
  const sentences = frameworkSentences(sections[service]);
  const quote = frameworkExcerpt(sentences.filter(line => !['historical', 'planned'].includes(frameworkSource(line)) &&
    (frameworkNoService.some(pattern => pattern.test(line)) || /^no .*skill/i.test(line) && explicitNone.test(line))));
  const delivered = frameworkDeliveredService(sentences, service);
  return { quote, delivered, canceled: Boolean(quote && !delivered && timing.kind === 'zero') };
}

function frameworkService(sections, service, timing, cancellation) {
  const text = sections[service] ?? '';
  const skill = service !== 'respite';
  const sentences = frameworkSentences(text);
  if (cancellation.canceled) return [{ title: 'Session status', findings: [{
    ...frameworkSkip('Canceled / No service', 'The note documents why no service took place and records zero service duration.'),
    quote: cancellation.quote
  }] }];
  if (cancellation.quote && !cancellation.delivered) {
    const feedback = timing.kind === 'positive' || timing.kind === 'conflict'
      ? 'The cancellation statement and the recorded time or duration disagree.'
      : 'The cancellation is documented. Zero service duration could not be verified.';
    return [{ title: 'Session status', findings: [{
      ...frameworkFinding('Service delivery', '', feedback, frameworkQuestion('What service duration and times should be recorded for this session?', cancellation.quote)),
      quote: cancellation.quote
    }] }];
  }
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
  if (!skill) return [{ title: 'Respite details', findings: frameworkRespiteFindings(frameworkDeliveredFrames(sentences)) }];
  const delivered = sentences.some(line => frameworkSource(line) === 'delivered');
  const grouped = skillEntries(text).map(frameworkSplitActivities);
  const count = grouped.reduce((sum, entry) => sum + entry.units.length, 0);
  let number = 0;
  const results = grouped.flatMap(entry => {
    const unlinkedStaff = entry.unlinked.some(line => frameworkStaffEvidence(frameworkActionText(line)));
    const unlinkedMethod = unlinkedStaff && entry.unlinked.some(line =>
      frameworkSupportMethod.test(line) || /\b(?:modeled|modelled|demonstrated|showed)\b/i.test(line) ||
      frameworkStaffEvidence(line) === 'practical assistance');
    const items = entry.units.map(unit => {
      number += 1;
      const named = unit.label || unit.heading;
      return {
        title: unit.heading || named || (count > 1 ? 'Activity ' + number : 'Skill practice details'),
        activity: Boolean(named || count > 1),
        activityName: named,
        findings: frameworkSkillFindings(unit, sections).map(finding => {
          if (finding.status !== 'review') return finding;
          if (!delivered || unit.unclearActor && ['Observed member response', 'Session outcome'].includes(finding.label)) {
            return { ...finding, suggestion: '' };
          }
          if (!unlinkedStaff) return finding;
          if (finding.label === 'Staff teaching or practice support' || (unlinkedMethod && finding.label === 'Support level')) {
            return { ...finding, feedback: 'Staff support is documented. The note does not link it clearly to this activity.', suggestion: '' };
          }
          if (finding.label === 'Support level' && !finding.suggestion) {
            return { ...finding, suggestion: frameworkQuestion('Once the activity is identified, what type or amount of support did the member receive?',
              frameworkExcerpt(entry.unlinked.filter(line => frameworkStaffEvidence(line)))) };
          }
          return finding;
        })
      };
    });
    if (entry.unlinked.length) items.push({ title: 'Activity linkage', activity: true, findings: [{
      ...frameworkFinding('Unlinked evidence', '', 'The note mentions multiple activities without clearly tying this intervention or response to one activity.',
        frameworkQuestion('Which activity did this action or response belong to?', frameworkExcerpt(entry.unlinked))), quote: frameworkExcerpt(entry.unlinked)
    }] });
    if (entry.unclearActor.length) items.push({ title: 'Action attribution', activity: true, findings: [{
      ...frameworkFinding('Unclear attribution', '', 'A pronoun describes an action without a clear member or staff actor.',
        'Who performed the action described here?'), quote: frameworkExcerpt(entry.unclearActor)
    }] });
    return items;
  });
  if (!delivered) results.unshift({ title: 'Service delivery', findings: [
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
  const overnightHours = range && range.start !== range.end && ((range.start >= 21 * 60 && (range.end > range.start || range.end <= 8 * 60)) ||
    (range.start < 6 * 60 && range.end <= 8 * 60));
  return Boolean(overnightHours || delivered.some(line =>
    /\b(?:overnight|slept all night|sleep checks?|bed checks?|safety checks?)\b/i.test(line)));
}

function frameworkServicesForShift(sections, recognized) {
  const services = [...recognized];
  if (services.includes('respite') && !services.some(service => service === 'skills' || service === 'general') && frameworkSleepShift(sections)) services.push('skills');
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

function frameworkClock(value) {
  const match = /^(\d{1,2})(?::([0-5]\d))?\s*([ap]\.?m\.?)?$/i.exec(value.trim());
  if (!match || (!match[2] && !match[3])) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2] || 0);
  if (match[3]) {
    if (hour < 1 || hour > 12) return null;
    return (hour % 12 + (/^p/i.test(match[3]) ? 12 : 0)) * 60 + minute;
  }
  return hour < 24 ? hour * 60 + minute : null;
}

function frameworkDatedRange(date, value) {
  const { range } = frameworkRecordedTime(value);
  if (!date || !range || range.start === range.end) return null;
  const day = Date.parse(date + 'T00:00:00Z') / 60000;
  return { start: day + range.start, end: day + range.end + (range.end < range.start ? 1440 : 0) };
}

function frameworkSignedAt(sections) {
  const dated = sections.signedDate || sections.signature || '';
  const dateText = /\b(?:\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{4})(?=T|\b)/.exec(dated);
  if (!dateText) return null;
  const date = frameworkDateKey(dateText[0]);
  if (!date) return null;
  const tail = dated.slice(dateText.index + dateText[0].length);
  const timeText = sections.signedTime?.trim() ||
    /^\s*(?:T|at\s+|,\s*)?(\d{1,2}:[0-5]\d)(?::[0-5]\d)?\s*([ap]\.?m\.?)?\s*$/i.exec(tail)?.slice(1).filter(Boolean).join(' ');
  const time = timeText ? frameworkClock(timeText) : null;
  return { date, text: dated.trim(), stamp: time === null ? null : Date.parse(date + 'T00:00:00Z') / 60000 + time };
}

function frameworkOverlap(first, second) {
  return first && second && Math.max(first.start, second.start) < Math.min(first.end, second.end);
}

function frameworkNormalized(text = '') {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function frameworkRecordDate(sections) {
  const keys = [...new Set((sections.serviceDate ?? '').split('\n').map(value => frameworkDateKey(value.trim())))];
  return keys.length === 1 ? keys[0] : '';
}

function frameworkNarrativeFingerprint(text = '') {
  const lines = frameworkSentences(text).filter(line => frameworkSource(line) === 'delivered');
  const wording = frameworkNormalized(lines.join(' '));
  const tokens = wording.split(/\s+/);
  // Short routine descriptions and stock check-in lines are not distinctive enough.
  const routineSleep = frameworkSleepShift({ respite: text }) &&
    !/\b(?:woke|awoke|got up|asked|requested|restroom|bathroom|restless|distress|walked|ate|drank|pain)\b/i.test(wording);
  if (tokens.length < 18 || lines.length < 2 ||
      routineSleep ||
      !lines.some(line => frameworkMemberEvidence(line)) ||
      !lines.some(line => frameworkStaffEvidence(line))) return null;
  const shingles = new Set(tokens.slice(0, -2).map((_, i) => tokens.slice(i, i + 3).join(' ')));
  const quantities = tokens.filter(token => /^(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)$/.test(token));
  return { wording, shingles, quantities: quantities.join(' '), lead: lines[0] };
}

function frameworkSimilarNarratives(first, second) {
  if (!first || !second) return false;
  if (first.wording === second.wording) return true;
  if (first.quantities !== second.quantities || Math.min(first.shingles.size, second.shingles.size) < 15) return false;
  let shared = 0;
  for (const shingle of first.shingles) if (second.shingles.has(shingle)) shared += 1;
  return shared / Math.max(first.shingles.size, second.shingles.size) >= 0.86;
}

function frameworkCompareRecords(records, locations = []) {
  const comparisons = records.map(() => ({ content: [], administrative: [] }));
  const prepared = records.map(sections => {
    const date = frameworkRecordDate(sections);
    const time = sections.shiftTime?.trim() ?? '';
    return {
      date, time, member: frameworkNormalized(sections.member), staff: frameworkNormalized(sections.staffName),
      range: frameworkDatedRange(date, time),
      narratives: ['respite', 'skills', 'general'].map(key => frameworkNarrativeFingerprint(sections[key]))
    };
  });
  const similar = records.map(() => new Set());
  const overlap = records.map(() => new Set());
  for (const [index, record] of prepared.entries()) {
    for (let other = index + 1; other < prepared.length; other += 1) {
      const peer = prepared[other];
      const distinct = (record.date && peer.date && record.date !== peer.date) ||
        (record.time && peer.time && record.time !== peer.time) || (record.staff && peer.staff && record.staff !== peer.staff);
      if (distinct && record.narratives.some((narrative, kind) => frameworkSimilarNarratives(narrative, peer.narratives[kind]))) {
        similar[index].add(other);
        similar[other].add(index);
      }
      if ((record.member && record.member === peer.member || record.staff && record.staff === peer.staff) &&
          frameworkOverlap(record.range, peer.range)) {
        overlap[index].add(other);
        overlap[other].add(index);
      }
    }
  }
  const label = index => (locations[index] || 'shift ' + (index + 1)) +
    (prepared[index].date ? ' (' + prepared[index].date + (prepared[index].time ? ', ' + prepared[index].time : '') + ')' : '');
  const reviewedOverlaps = new Set();
  for (const [index, record] of prepared.entries()) {
    if (similar[index].size) {
      const peer = [...similar[index]][0];
      const same = record.narratives.find((narrative, kind) => frameworkSimilarNarratives(narrative, prepared[peer].narratives[kind]));
      comparisons[index].content.push({
        ...frameworkFinding('Similar narrative across shifts', '', 'Substantially similar wording also appears in ' +
          [...similar[index]].map(label).join(', ') + '. Repeated routines can legitimately be similar.',
          frameworkQuestion('Can you confirm that the documented actions and responses occurred on this shift?', same.lead)),
        quote: same.lead
      });
    }
    if (!overlap[index].size || reviewedOverlaps.has(index)) continue;
    const connected = new Set([index]);
    for (const shift of connected) {
      for (const peer of overlap[shift]) connected.add(peer);
    }
    for (const shift of connected) reviewedOverlaps.add(shift);
    const recordsInReview = [...connected].sort((first, second) => first - second).map(label);
    comparisons[index].administrative.push(frameworkFinding('Overlapping recorded shifts', '',
      'Overlapping time ranges for the same member or staff connect ' + recordsInReview.join(', ') + '.',
      'Can a supervisor verify the recorded times for these shifts?'));
  }
  return comparisons;
}

function frameworkIntegrity(sections, entries, shiftTiming) {
  const content = [];
  const administrative = [];
  const respite = frameworkNormalized(sections.respite);
  const skill = frameworkNormalized(sections.skills ?? sections.general);
  if (respite.length >= 25 && skill.length >= 25 && respite === skill && !entries.some(entry => entry.cancellation.canceled)) {
    content.push(frameworkFinding('Duplicate service narratives', '', 'The respite and skill-building sections contain the same narrative.',
      'Which details describe respite and which describe targeted skill practice during this shift?'));
  }
  const progress = [...frameworkSentences(sections.progress), ...frameworkSentences(sections.skills ?? sections.general)]
    .find(line => /\b(?:made (?:good |significant )?progress|has improved|improved over time|is improving|mastered (?:the |their )?goal)\b/i.test(line) &&
      !frameworkReport.test(line) && !/\b(?:after the break|during this (?:session|activity)|within the session)\b/i.test(line));
  const progressEvidence = (sections.progress ?? '') + ' ' + (sections.skills ?? sections.general ?? '');
  const comparison = /\b(?:compared (?:with|to) (?:the )?(?:last|prior|previous|baseline)|(?:fewer|more|less)\b[^.!?;]{0,35}\bthan (?:before|last|previously)|from \d+ (?:prompts? |cues? )?to \d+|(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten) (?:prompts?|cues?|steps?)\b[^.!?;]{0,20}\b(?:last (?:visit|session|week)|previously))\b/i;
  if (progress && !comparison.test(progressEvidence)) {
    content.push(frameworkFinding('Progress comparison', '', 'The note claims progress or mastery without a comparison to earlier performance.',
      frameworkQuestion('What earlier observation supports the comparison with this session?', progress)));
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
  const inheritedCancellationReview = entries.some(entry => entry.timing.inherited && entry.cancellation.quote && !entry.cancellation.delivered);
  const badShiftTiming = ['unclear', 'conflict'].includes(shiftTiming.kind) || shiftTiming.kind === 'missing' &&
    (Object.hasOwn(sections, 'shiftTime') || Object.hasOwn(sections, 'shiftDuration'));
  const shiftConflictsWithDeliveredService = shiftTiming.kind === 'zero' && entries.some(entry =>
    entry.timing.inherited ? !entry.cancellation.canceled && !entry.cancellation.quote : entry.timing.kind === 'positive');
  if (badShiftTiming && !inheritedCancellationReview || shiftConflictsWithDeliveredService) {
    administrative.push(frameworkFinding('Shift time', '', 'The shift start and end times are missing, inconsistent, or unclear.',
      shiftConflictsWithDeliveredService ? 'The recorded shift duration is zero. What time was worked, or what explains the zero duration?' :
        'What were the recorded start and end times or duration for this shift?'));
  }
  for (const { service, timing, cancellation } of entries) {
    if (timing.inherited || !timing.specific || cancellation.canceled || cancellation.quote && !cancellation.delivered) continue;
    const shift = shiftTiming.range;
    const span = timing.range;
    const outsideShift = service !== 'respite' && shift && span && shiftTiming.kind === 'positive' && timing.kind === 'positive' &&
      shift.end >= shift.start && span.end >= span.start && (span.start < shift.start || span.end > shift.end);
    if (outsideShift || ['unclear', 'conflict', 'zero'].includes(timing.kind)) {
      const label = { respite: 'Respite time', skills: 'Skill-building time', general: 'Skill-building time' }[service];
      const feedback = timing.kind === 'zero' ? 'The service has zero recorded duration without a supported cancellation.' :
        'The recorded service time is unclear, inconsistent, or falls outside the recorded shift.';
      administrative.push(frameworkFinding(label, '', feedback,
        'What start and end times or duration should be recorded for this service?'));
    }
  }
  const date = frameworkRecordDate(sections);
  const respiteRange = frameworkDatedRange(date, sections.respiteTime);
  const skillRange = frameworkDatedRange(date, sections.skillTime);
  if (frameworkOverlap(respiteRange, skillRange)) administrative.push(frameworkFinding('Overlapping service times', '',
    'The separately recorded respite and skill-building time ranges overlap.',
    frameworkQuestion('Which time range belongs to each service?', sections.respiteTime + ' and ' + sections.skillTime)));
  const signed = frameworkSignedAt(sections);
  const shift = frameworkDatedRange(date, sections.shiftTime);
  const signedBeforeEnd = signed && shift && signed.stamp !== null && signed.stamp < shift.end;
  const signedBefore = date && signed && signed.date < date;
  const unsigned = Object.hasOwn(sections, 'signature') && (missing.test(sections.signature.trim()) ||
    /^(?:unsigned|pending|not signed)$/i.test(sections.signature.trim()));
  const signer = sections.signature?.trim() ?? '';
  const name = sections.staffName?.trim() ?? '';
  const looksLikeName = value => /^[\p{L}][\p{L} .’'-]+\s+[\p{L}][\p{L} .’'-]+$/u.test(value);
  const mismatchedSigner = looksLikeName(name) && looksLikeName(signer) &&
    !/\b(?:signed|signature|initials|reviewed|see attached)\b/i.test(signer) && frameworkNormalized(name) !== frameworkNormalized(signer);
  const invalidSignedDate = Object.hasOwn(sections, 'signedDate') && !signed;
  if (signedBeforeEnd) administrative.push({
    ...frameworkFinding('Signature before shift end', '', 'The recorded signature timestamp is earlier than the recorded shift end.',
      frameworkQuestion('Which signature or shift-end time should be verified?', signed.text + ' · Shift ' + sections.shiftTime)),
    quote: signed.text
  });
  if (unsigned || (signedBefore && !signedBeforeEnd) || mismatchedSigner || invalidSignedDate) administrative.push(frameworkFinding('Staff signature', '',
    'The staff signature is missing, its date is unclear or precedes the service date, or the signer differs from the documented staff name.',
    frameworkQuestion('Who signed the note, and when was it signed?', sections.signedDate || sections.signature)));
  return { content, administrative };
}

function auditFunctionalRecord(sections, services, comparison) {
  const shiftTiming = frameworkRecordedTime(sections.shiftTime, sections.shiftDuration);
  // The overnight rule can add a skill check even when there is no recorded skill service.
  const recorded = [...services].filter(service => Object.hasOwn(sections, service));
  const entries = [...services].map(service => {
    const prefix = service === 'respite' ? 'respite' : 'skill';
    const specific = Object.hasOwn(sections, prefix + 'Time') || Object.hasOwn(sections, prefix + 'Duration');
    let timing = { kind: 'missing', specific };
    if (specific) {
      timing = { ...frameworkRecordedTime(sections[prefix + 'Time'], sections[prefix + 'Duration']), specific };
      if (recorded.length === 1 && (timing.kind === 'zero' && ['positive', 'conflict'].includes(shiftTiming.kind) ||
          timing.kind === 'positive' && shiftTiming.kind === 'zero')) timing.kind = 'conflict';
    } else if (recorded.includes(service) && (recorded.length === 1 || shiftTiming.kind === 'zero')) {
      timing = { ...shiftTiming, inherited: true };
    }
    return { service, timing, cancellation: frameworkCancellation(sections, service, timing) };
  });
  const results = entries.map(({ service, timing, cancellation }) => ({ service, groups: frameworkService(sections, service, timing, cancellation) }));
  const { content, administrative } = frameworkIntegrity(sections, entries, shiftTiming);
  if (comparison) {
    content.push(...comparison.content);
    administrative.push(...comparison.administrative);
  }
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
  const records = shifts.map(text => {
    const sections = splitNote(text);
    const services = ['respite', 'skills', 'general'].filter(key => Object.hasOwn(sections, key));
    if (!services.length) {
      sections[selectedService] = sections.preamble ?? '';
      services.push(selectedService);
    }
    return { sections, services: frameworkServicesForShift(sections, services) };
  });
  const comparisons = frameworkCompareRecords(records.map(record => record.sections));
  return records.flatMap(({ sections, services }, index) => {
    const results = auditFunctionalRecord(sections, services, comparisons[index]);
    return results.flatMap(result => result.groups.map(group => {
      const service = { respite: 'Respite', skills: 'Skill building', general: 'General Summary',
        integrity: 'Documentation integrity', administrative: 'Administrative review' }[result.service];
      const heading = shifts.length > 1 ? 'Shift ' + (index + 1) +
        (sections.serviceDate ? ' · ' + sections.serviceDate.split('\n')[0] : '') + ' · ' : '';
      const label = group.activityName || group.title;
      const title = heading + (results.length > 1 ? service + ' · ' : '') + label;
      return { ...group, title, activityName: title,
        supervisor: result.service === 'integrity' || result.service === 'administrative' };
    }));
  });
}
