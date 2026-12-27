/* Daily anonymous browser counter. No cookies, raw IPs, query strings, or form data. */
(() => {
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl || /bot|crawler|spider|headless|preview/i.test(navigator.userAgent)) return;
  const path = location.pathname;
  if (/^\/(workspace|admin|member|_stats)(\/|\.|$)/.test(path)) return;
  let sent = false;
  const send = () => {
    if (sent || document.visibilityState !== 'visible') return;
    sent = true;
    const day = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Jakarta'}).format(new Date());
    const random = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2,'0')).join('');
    let visitor;
    try {
      let item = JSON.parse(localStorage.getItem('seru-stats-day') || 'null');
      if (!item || item.day !== day || !/^[a-f0-9]{32}$/.test(item.id)) {
        item = {day, id:random()};
        localStorage.setItem('seru-stats-day', JSON.stringify(item));
      }
      visitor = item.id;
    } catch { visitor = random(); }
    let referrer = '';
    try { referrer = document.referrer ? new URL(document.referrer).origin : ''; } catch {}
    fetch('/_stats/collect/', {method:'POST', headers:{'Content-Type':'application/json'}, credentials:'omit', keepalive:true, body:JSON.stringify({visitor,path,referrer})}).catch(() => {});
  };
  if (document.visibilityState === 'visible') send();
  else document.addEventListener('visibilitychange', send, {once:true});
})();
