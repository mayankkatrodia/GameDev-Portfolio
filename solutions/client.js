(() => {
  const query = new URLSearchParams(location.search);
  const ref = (query.get('ref') || '').replace(/[^\w-]/g, '').slice(0,40);
  if (ref) document.querySelectorAll('a[href$=".html"],a[href*=".html?"]').forEach(a => {
    const url = new URL(a.href);
    if (url.origin === location.origin) { url.searchParams.set('ref',ref); a.href=url.href; }
  });
  const form = document.querySelector('#inquiry');
  if (!form) return;
  const fields = form.elements;
  for (const name of ['service','plan']) {
    const select = fields.namedItem(name);
    if ([...select.options].some(o=>o.value===query.get(name))) select.value=query.get(name);
  }
  if (query.get('call')==='1') fields.request.value='call';
  const status = document.querySelector('#status');
  const send = form.querySelector('.btn-primary');
  function update() {
    const phone = fields.reply.value==='WhatsApp';
    document.querySelector('#phoneWrap').hidden=!phone;
    fields.phone.disabled=!phone;
    fields.phone.required=phone;
    send.textContent=fields.request.value==='call'?'Request a free call':'Request a custom quote';
  }
  form.addEventListener('change',update);
  update();
  if (form.dataset.endpoint) document.querySelector('#delivery').textContent='Send your inquiry directly or review it in WhatsApp. Please omit passwords and confidential files.';
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const lines=[];
    for (const field of form.elements) {
      if (!field.name || field.disabled) continue;
      const value=field.selectedOptions?.[0]?.text || field.value.trim();
      if (value) lines.push(field.labels[0].firstChild.textContent.replace(' *','')+': '+value);
    }
    const subject=fields.request.selectedOptions[0].text+' — '+fields.service.selectedOptions[0].text+(ref?' ['+ref+']':'');
    const message=lines.join('\n');
    const wa=e.submitter?.value==='wa';
    if (!wa && form.dataset.endpoint) {
      send.disabled=true;
      try {
        const response=await fetch(form.dataset.endpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({subject,message,email:fields.email.value})});
        if (!response.ok) throw Error();
        status.textContent='Inquiry received. I’ll reply using the details you provided.';
      } catch {status.textContent='Delivery could not be confirmed. Your brief is still here. Use WhatsApp or email me directly.';}
      finally {send.disabled=false;}
      return;
    }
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
