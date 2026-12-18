(() => {
  const query = new URLSearchParams(location.search);
  const ref = (query.get('ref') || '').replace(/[^\w-]/g, '').slice(0,40);
  if (ref) document.querySelectorAll('a[href$=".html"],a[href*=".html?"]').forEach(a => {
    const url = new URL(a.href);
    if (url.origin === location.origin) { url.searchParams.set('ref',ref); a.href=url.href; }
  });
  const form = document.querySelector('#inquiry');
  if (!form) return;

  // Call hours in India time. Change these to change the times visitors can ask for.
  const HOURS = [10,11,12,13,14,15,16,17,18,19,20,21];
  const DAYS_OFF = [0];        // 0 = Sunday
  const NOTICE_HOURS = 12;     // earliest call from now

  const $ = s => document.querySelector(s);
  const fields = form.elements;
  const locale = /^en/.test(navigator.language) ? navigator.language : 'en-GB';
  const INDIA = 'Asia/Kolkata';
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || INDIA;
  let call = 0, deadline = '', day = '';

  // Days are 'YYYY-MM-DD' strings, so no time zone can shift them. The call is a timestamp.
  const formatters = {};
  const format = (value, timeZone, options) => (formatters[timeZone + JSON.stringify(options)] ??= new Intl.DateTimeFormat(options.locale || locale, {timeZone,...options})).format(value);
  const dayOf = (time, timeZone) => format(time, timeZone, {locale:'en-CA',year:'numeric',month:'2-digit',day:'2-digit'});
  const dayName = (key, extra) => format(new Date(key), 'UTC', {weekday:'long',day:'numeric',month:'long',...extra});
  const timeName = (time, timeZone, locale) => format(time, timeZone, {locale,hour:'numeric',minute:'2-digit'});
  const callName = (time, timeZone, locale) => format(time, timeZone, {locale,weekday:'short',day:'numeric',month:'short',year:'numeric'}) + ', ' + timeName(time, timeZone, locale);
  const city = zone.split('/').pop().replaceAll('_',' ').replace('Calcutta','Kolkata');
  const key = date => date.toISOString().slice(0,10);
  const addDays = (k, n) => { const d = new Date(k); d.setUTCDate(d.getUTCDate()+n); return key(d); };
  const addMonths = (k, n) => {
    const [y,m,d] = k.split('-').map(Number);
    return key(new Date(Date.UTC(y, m-1+n, Math.min(d, new Date(Date.UTC(y,m+n,0)).getUTCDate()))));
  };

  // Calls on one of the visitor's days, leaving out the middle of their night.
  function slotsOn(k) {
    const out = [];
    for (const india of [addDays(k,-1), k, addDays(k,1)]) {
      if (DAYS_OFF.includes(new Date(india).getUTCDay())) continue;
      for (const hour of HOURS) {
        const time = Date.parse(`${india}T${String(hour).padStart(2,'0')}:00:00+05:30`);
        const local = +format(time, zone, {locale:'en-GB',hour:'2-digit',hourCycle:'h23'});
        if (time > Date.now()+NOTICE_HOURS*36e5 && dayOf(time,zone)===k && local>=7 && local<22) out.push(time);
      }
    }
    return out;
  }

  // Month calendar. Arrow keys, Page Up/Down, Home and End move through the days.
  function calendar(root, label, {days, free, picked, pick}) {
    const first = () => dayOf(Date.now(), zone), last = () => addDays(first(), days);
    const clamp = k => k<first() ? first() : k>last() ? last() : k;
    const week = new Intl.Locale(locale), start = (week.getWeekInfo?.() ?? week.weekInfo)?.firstDay % 7 || 0;
    let cursor = '';
    function draw(focus) {
      if (!cursor) { cursor = first(); while (!free(cursor) && cursor<last()) cursor = addDays(cursor,1); }
      cursor = clamp(cursor);
      const month = cursor.slice(0,7), one = new Date(month+'-01');
      const cells = Array((one.getUTCDay()-start+7)%7).fill('<td></td>');
      for (let k = month+'-01'; k.startsWith(month); k = addDays(k,1)) {
        const open = k>=first() && k<=last() && free(k), on = picked(k);
        cells.push(`<td><button type="button" data-day="${k}" tabindex="${k===cursor?0:-1}" aria-label="${dayName(k,{year:'numeric'})}${open?'':', not available'}" aria-pressed="${on}" aria-disabled="${!open}"${k===first()?' class="today" aria-current="date"':''}>${+k.slice(8)}</button></td>`);
      }
      const rows = []; while (cells.length) rows.push('<tr>'+cells.splice(0,7).join('')+'</tr>');
      const heads = [...Array(7)].map((_,i) => { const d = new Date(Date.UTC(2023,0,1+start+i)); return `<th scope="col" abbr="${format(d,'UTC',{weekday:'long'})}">${format(d,'UTC',{weekday:'short'}).slice(0,2)}</th>`; });
      root.innerHTML = `<div class="cal-head"><button type="button" data-go="-1" aria-label="Previous month"${month<=first().slice(0,7)?' disabled':''}>‹</button><p aria-live="polite">${format(one,'UTC',{month:'long',year:'numeric'})}</p><button type="button" data-go="1" aria-label="Next month"${month>=last().slice(0,7)?' disabled':''}>›</button></div><table role="grid" aria-label="${label}"><thead><tr>${heads.join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
      if (focus) (root.querySelector(focus) || root.querySelector(`[data-day="${cursor}"]`)).focus();
    }
    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.go) { cursor = addMonths(cursor, +b.dataset.go); draw(`[data-go="${b.dataset.go}"]:enabled`); return; }
      if (b.getAttribute('aria-disabled')==='true') return;
      cursor = b.dataset.day; pick(cursor); draw(`[data-day="${cursor}"]`);
    });
    root.addEventListener('keydown', e => {
      const from = e.target.dataset.day; if (!from) return;
      const weekday = (new Date(from).getUTCDay()-start+7)%7;
      const to = {ArrowLeft:()=>addDays(from,-1),ArrowRight:()=>addDays(from,1),ArrowUp:()=>addDays(from,-7),ArrowDown:()=>addDays(from,7),
        Home:()=>addDays(from,-weekday),End:()=>addDays(from,6-weekday),PageUp:()=>addMonths(from,-1),PageDown:()=>addMonths(from,1)}[e.key];
      if (!to) return;
      e.preventDefault(); cursor = to(); draw('[tabindex="0"]');
    });
    return {draw, reset() { cursor = ''; }, get cursor() { return cursor; }};
  }

  const callCal = calendar($('#callCal'), 'Choose a day for the call', {days:60, free:k=>slotsOn(k).length>0, picked:k=>k===day, pick:k=>{day=k;showMonth(false);$('#week [aria-pressed=true]').focus();}});
  const dateCal = calendar($('#dateCal'), 'Choose a target date', {days:730, free:()=>true, picked:k=>k===deadline, pick:k=>{
    deadline = k;
    form.querySelectorAll('[name=timing]').forEach(r=>r.checked=false);
    $('#datePicker').hidePopover(); update();
  }});

  // The popup shows seven days and their times. The month is one tap away.
  function drawCall(focus) {
    callCal.reset(); callCal.draw();
    const first = callCal.cursor;
    day ||= call ? dayOf(call,zone) : first;
    const from = day < addDays(first,7) ? first : day, slots = slotsOn(day), hour = t => +format(t,zone,{locale:'en-GB',hour:'2-digit',hourCycle:'h23'});
    $('#slotDay').textContent = dayName(day);
    $('#week').innerHTML = [...Array(7)].map((_,i) => { const k = addDays(from,i); return `<button type="button" data-day="${k}" aria-label="${dayName(k)}" aria-pressed="${k===day}"${slotsOn(k).length?'':' disabled'}><small>${format(new Date(k),'UTC',{weekday:'short'})}</small>${+k.slice(8)}</button>`; }).join('');
    $('#slots').innerHTML = [['Morning',0,12],['Afternoon',12,17],['Evening',17,24]].map(([name,a,b]) => {
      const times = slots.filter(t => hour(t)>=a && hour(t)<b);
      return times.length ? `<p id="slots${a}">${name}</p><div class="slot-list" role="group" aria-labelledby="slots${a}">${times.map(t => `<button type="button" data-time="${t}" aria-pressed="${t===call}">${timeName(t,zone)}</button>`).join('')}</div>` : '';
    }).join('');
    if (focus) $(focus)?.focus();
  }
  function showMonth(on) {
    $('#callCal').hidden = !on; $('#week').hidden = $('#slots').hidden = on;
    $('#monthToggle').textContent = on ? 'See times' : 'See month';
    on ? callCal.draw() : drawCall();
    place($('#callPicker'), $('#callField'));
  }
  $('#monthToggle').addEventListener('click', () => showMonth($('#callCal').hidden));
  $('#week').addEventListener('click', e => { const k = e.target.closest('button')?.dataset.day; if (k) { day = k; drawCall(`#week [data-day="${k}"]`); place($('#callPicker'), $('#callField')); } });
  $('#slots').addEventListener('click', e => { if (e.target.dataset.time) { call = +e.target.dataset.time; $('#callPicker').hidePopover(); update(); } });

  // Under the field when there is room, otherwise above it. Phones get a sheet from CSS.
  function place(panel, field) {
    const f = field.getBoundingClientRect(), h = panel.offsetHeight, page = document.documentElement.clientWidth;
    const above = innerHeight-f.bottom < h+16 && f.top > h+16;
    panel.style.left = scrollX+Math.max(12, Math.min(f.left, page-panel.offsetWidth-12))+'px';
    panel.style.top = scrollY+(above ? f.top-h-8 : f.bottom+8)+'px';
  }
  for (const [panel,field,open] of [['#callPicker','#callField',()=>{day='';showMonth(false);$('#week [aria-pressed=true]').focus({preventScroll:true});}],['#datePicker','#dateField',()=>{dateCal.draw();place($('#datePicker'),$('#dateField'));$('#dateCal [tabindex="0"]').focus({preventScroll:true});}]])
    $(panel).addEventListener('toggle', e => { if (e.newState==='open') { open(); e.target.scrollIntoView({block:'nearest'}); } });

  $('#zone').textContent = `Shown in your local time (${city})`;

  for (const name of ['service','plan']) {
    const value = query.get(name);
    if ([...form.querySelectorAll(`[name=${name}],[name=${name}] option`)].some(o=>o.value===value)) fields[name].value = value;
  }
  if (fields.plan.value) form.querySelector('details').open = true;
  if (query.get('call')==='1') fields.request.value='call';

  const status = $('#status'), send = form.querySelector('.btn-primary');
  // Everything the visitor filled in, as [label, value]. Used by the summary and the message.
  function answers() {
    const out = [];
    for (const f of fields) {
      if (!f.name || f.matches(':disabled') || (f.type==='radio' && !f.checked)) continue;
      const value = f.type==='radio' ? f.nextElementSibling.textContent : f.value && (f.selectedOptions?.[0].text ?? f.value.trim());
      if (value) out.push([f.closest('[data-label]')?.dataset.label ?? f.labels[0].firstChild.textContent.replace(' *',''), value]);
    }
    return out;
  }
  function summarize() {
    $('#summary').replaceChildren(...answers().filter(([label])=>/^(Request|Service|Call time|Target date|Budget|Engagement)/.test(label)).flatMap(([label,value]) => {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = label; dd.textContent = label==='Call time' && call ? callName(call,zone) : value; return [dt,dd];
    }));
  }
  function update() {
    const calling = fields.request.value==='call', other = fields.connect.value==='Other app';
    for (const [id,on] of [['#callBlock',calling],['#dateBlock',!calling]]) { $(id).hidden = !on; $(id).disabled = !on; }
    if (form.querySelector('[name=timing]:checked')) deadline = '';
    fields.deadline.value = deadline && dayName(deadline,{year:'numeric'});
    $('#dateField').textContent = deadline ? format(new Date(deadline),'UTC',{day:'numeric',month:'short',year:'numeric'}) : 'Pick a date';
    $('#dateField').setAttribute('aria-pressed', !!deadline);
    if (call) {
      $('#callField').textContent = callName(call,zone);
      // Mayank reads this one, so India time comes first. The form itself shows only the visitor's time.
      const mine = callName(call,INDIA,'en-IN'), theirs = callName(call,zone,'en-IN');
      fields.call.value = mine===theirs ? mine+' India time' : `${mine} India time (my time: ${theirs}, ${city})`;
    }
    $('#connectHint').textContent = fields.connect.selectedOptions[0].dataset.hint;
    $('#otherWrap').hidden = !other;
    fields.other.disabled = !other;
    fields.other.required = other;
    send.textContent = calling ? 'Request a free call' : 'Request a custom quote';
    summarize();
  }
  // A call can't happen by email, so switching the request also switches that default.
  const matchConnect = () => { const [from,to] = fields.request.value==='call' ? ['Email','Google Meet'] : ['Google Meet','Email']; if (fields.connect.value===from) fields.connect.value = to; };
  for (const radio of fields.request) radio.addEventListener('change', matchConnect);
  matchConnect();
  // Any spacing is fine. Without a country code the number can't be called from India.
  fields.phone.addEventListener('input', () => {
    const number = fields.phone.value.replace(/[\s().-]/g,'');
    fields.phone.setCustomValidity(!number || /^(\+|00)[1-9]\d{6,14}$/.test(number) ? '' : 'Enter the full number with your country code, for example +1 or +44.');
  });
  form.addEventListener('change',update);
  update();

  const named = name => form.querySelector(`[name=${name}]:checked + b`).textContent;
  const subjectLine = () => named('request')+' — '+named('service')+(ref?' ['+ref+']':'');

  // Direct sending: captcha, then a code by email, then the request goes out (server/quote.gs).
  // While data-endpoint is empty, the form opens the visitor's email app instead.
  const endpoint = form.dataset.endpoint, dialog = $('#codeDialog'), code = $('#code'), codeStatus = $('#codeStatus');
  const ERRORS = {
    email: 'Please check your email address.',
    captcha: 'The security check didn’t finish. Please try again.',
    limit: 'Too many codes were sent to this address. Wait an hour, or use WhatsApp.',
    wrong: 'That code isn’t right. Check the email and try again.',
    expired: 'This code no longer works. Please ask for a new one.',
    failed: 'Sending didn’t work. Everything you wrote is still here. Please use WhatsApp, or email me directly.',
  };
  let widget, human = '', requestId = '';
  // A plain text body keeps this a simple request, which Apps Script needs. It can't answer a CORS preflight.
  const post = async data => {
    try { return await (await fetch(endpoint,{method:'POST',body:JSON.stringify(data),signal:AbortSignal.timeout(40000)})).json(); }
    catch { return {error:'failed'}; }
  };
  if (endpoint) {
    $('#delivery').textContent = 'I’ll email you a 6-digit code to confirm your address, then your request comes straight to me. Please leave out passwords and confidential files.';
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload = () => { widget = turnstile.render('#captcha', {sitekey:form.dataset.sitekey, theme:'dark', size:'flexible', appearance:'interaction-only', 'response-field':false, callback:t=>{human=t;}, 'expired-callback':()=>{human='';}}); };
    document.head.append(script);
  }
  async function requestCode() {
    const email = fields.email.value.trim();
    send.disabled = true;
    status.textContent = `Sending a code to ${email}…`;
    for (let i=0; i<60 && !human; i++) await new Promise(r=>setTimeout(r,250));
    const result = human ? await post({step:'code',email,token:human}) : {error:'captcha'};
    if (human) { human = ''; turnstile.reset(widget); }
    send.disabled = false;
    if (!result.id) { status.textContent = ERRORS[result.error] || ERRORS.failed; return; }
    requestId = result.id;
    status.textContent = codeStatus.textContent = code.value = '';
    $('#codeEmail').textContent = email;
    dialog.showModal();
  }
  code.addEventListener('input', () => {
    code.value = code.value.replace(/\D/g,'').slice(0,6);
    if (code.value.length===6) $('#codeForm').requestSubmit();
  });
  $('#codeForm').addEventListener('submit', async e => {
    e.preventDefault();
    const confirm = e.target.querySelector('.btn-primary');
    if (confirm.disabled) return;
    confirm.disabled = true;
    codeStatus.textContent = 'Sending your request…';
    const callTime = call && fields.request.value==='call' ? `${callName(call,zone)} (${city} time)` : '';
    const result = await post({step:'send',id:requestId,code:code.value,subject:subjectLine(),rows:answers(),callTime});
    confirm.disabled = false;
    if (!result.ok) { codeStatus.textContent = ERRORS[result.error] || ERRORS.failed; code.select(); return; }
    dialog.close();
    form.hidden = true;
    $('#done').hidden = false;
    $('#done').focus();
  });
  $('#newCode').addEventListener('click', () => { dialog.close(); form.requestSubmit(send); });
  $('#closeCode').addEventListener('click', () => dialog.close());

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const wa=e.submitter?.value==='wa';
    if (!wa && endpoint) { if (!send.disabled) requestCode(); return; }
    const subject=subjectLine(), message=answers().map(a=>a.join(': ')).join('\n');
    status.textContent='Finish sending in '+(wa?'WhatsApp':'your email app')+'. Your draft is still here.';
    const mail='mailto:mayankkatrodia@gmail.com?subject='+encodeURIComponent(subject)+'&body=';
    let body=encodeURIComponent(message);
    // Some Windows mail apps reject links longer than about 2,000 characters.
    if (!wa && (mail+body).length>2000) {
      try {await navigator.clipboard.writeText(message);}
      catch {status.textContent='Your brief is too long for an email link. Shorten the description or use WhatsApp.';return;}
      body=encodeURIComponent('[Paste your brief here. It is already copied.]');
      status.textContent='Your brief is long, so I copied it. Paste it into the email that opens, then send.';
    }
    if (wa) window.open('https://wa.me/919909400874?text='+encodeURIComponent(subject+'\n'+message),'_blank','noopener');
    else location.href=mail+body;
  });
})();
