// Online rooms. Browsers talk to each other directly (WebRTC, through peerjs.min.js). PeerJS's free public server only
// introduces them. This file moves messages. What the messages mean is decided in app.js.
const Net = (() => {
const PRE = 'animal-matching-cards-', ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ', BEAT = 4000, DEAD = 20000, GIVE_UP = 120000;
const options = () => window.PEER_OPTIONS || {}; // set this to use your own PeerJS server
let lib = null;
const load = () => lib ??= new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = 'peerjs.min.js'; s.onload = ok; s.onerror = () => { lib = null; s.remove(); no(); }; document.head.append(s);
});
const newCode = () => Array.from({ length: 4 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join('');
const readCode = t => { const c = String(t).toUpperCase().replace(/[^A-Z]/g, ''); return c.length === 4 ? c : null; };

// One open connection. Both sides send a beat, because a phone that goes to sleep does not say goodbye.
function link(c, msg, lost) {
  let seen = Date.now(), live = true;
  const l = { send(m) { if (live && c.open) c.send(m); }, close() { live = false; clearInterval(t); setTimeout(() => c.close(), 200); } };
  const end = () => { if (live) { l.close(); lost(l); } };
  const t = setInterval(() => { if (Date.now() - seen > DEAD) end(); else l.send({ t: 'beat' }); }, BEAT);
  c.on('data', m => { seen = Date.now(); if (live && m && typeof m === 'object' && m.t !== 'beat') msg(l, m); });
  c.on('close', end); c.on('error', end); return l;
}

// on: open(code), msg(link, m), lost(link), fail()
function host(on) {
  let peer, closed = false, opened = false, again;
  const start = () => {
    const code = newCode(); peer = new Peer(PRE + code, options());
    peer.on('open', () => { if (!opened) { opened = true; on.open(code); } });
    peer.on('connection', c => c.on('open', () => { if (!closed) link(c, on.msg, on.lost); }));
    // Players who are already in stay connected without the server. It is only needed to let people in.
    peer.on('disconnected', () => { clearTimeout(again); again = setTimeout(() => { if (!closed && !peer.destroyed && peer.disconnected) peer.reconnect(); }, 2000); });
    peer.on('error', e => {
      if (closed || opened) return; peer.destroy();
      if (e.type === 'unavailable-id') start(); else { closed = true; on.fail(); }
    });
  };
  load().then(() => { if (!closed) start(); }, () => { if (!closed) on.fail(); });
  return { close() { closed = true; clearTimeout(again); setTimeout(() => peer?.destroy(), 300); } };
}

// on: open(link), msg(link, m), retry(), fail(why), where why is 'errRoom', 'errNet' or 'errLost'
function join(code, on) {
  let peer, now = null, closed = false, been = false, since = 0, timer;
  const stop = () => { closed = true; clearTimeout(timer); now?.close(); const p = peer; setTimeout(() => p?.destroy(), 300); };
  const failed = why => {
    if (closed) return; clearTimeout(timer); peer?.destroy(); now = null;
    if (!been) { stop(); return on.fail(why); }
    if (!since) { since = Date.now(); on.retry(); }
    if (Date.now() - since > GIVE_UP) { stop(); return on.fail('errLost'); }
    timer = setTimeout(start, 2500);
  };
  const start = () => {
    if (closed) return; const p = peer = new Peer(options()); const mine = () => p === peer && !closed;
    timer = setTimeout(() => mine() && failed('errNet'), 15000);
    p.on('error', e => { if (mine() && !now) failed(e.type === 'peer-unavailable' ? 'errRoom' : 'errNet'); });
    p.on('open', () => {
      const c = p.connect(PRE + code, { reliable: true, serialization: 'json' });
      c.on('open', () => { if (!mine()) return c.close(); clearTimeout(timer); been = true; since = 0; now = link(c, on.msg, () => { if (mine()) failed('errLost'); }); on.open(now); });
    });
  };
  load().then(() => start(), () => failed('errNet'));
  return { close: stop };
}
return { host, join, readCode };
})();
