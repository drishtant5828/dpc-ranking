// Test site only: sample data. Opens with ?demo, lasts for this tab. Everyone here is made up and nothing is sent or saved.
// ?demo&me asks for a phone number, then shows that player's own profile, matches and the real leaderboard, with the sample games on top. Kept in this tab only.
// ?demo#w=<their Wrap share code> opens the same view without asking. The code is only in the link; that record has no other players' names.
// Logged in for real, only two gaps are filled: no open games and no DPC games. Those say "sample" and joining them stays on the phone.
(() => {
  const L = localStorage, SS = sessionStorage, q = new URLSearchParams(location.search);
  if (q.has('demo')) { SS.setItem('dpcDemo', '1'); SS.removeItem('dpcDemoG'); SS.removeItem('dpcDemoRsvp'); SS.removeItem('dpcBoards'); SS.removeItem('dpcDemoMe'); q.has('me') ? SS.setItem('dpcDemoAsk', '1') : SS.removeItem('dpcDemoAsk'); q.delete('demo'); q.delete('me'); history.replaceState(null, '', location.pathname + (String(q) ? '?' + q : '') + location.hash); }
  const W = (location.hash.match(/^#w=([0-9a-f]{32})$/) || [])[1];
  if (W) { SS.setItem('dpcDemo', '1'); SS.setItem('dpcDemoAsk', W); ['dpcDemoG', 'dpcDemoRsvp', 'dpcBoards', 'dpcDemoMe'].forEach(k => SS.removeItem(k)); history.replaceState(null, '', location.pathname); }
  let OWN = null; try { OWN = JSON.parse(SS.getItem('dpcDemoMe')); } catch (e) {}
  // from a private link: no names, points or match numbers, so the app gets only what is known (the Wrap reads the record as it is)
  if (OWN?.link && !/\/wrapped\//.test(location.pathname)) OWN.matches = OWN.matches.map(m => { const [a, b] = String(m.score || '').split('-').map(Number), tm = m.matchType === 'Tournament';
    return { ...m, partner: '', opponents: [], score: tm ? m.score : '', result: tm && a !== b ? (a > b ? 'W' : 'L') : '', matchId: (/first/i.test(m.venue) ? 'FS' : 'BP') + { Americano: 'AM', Tournament: 'TM' }[m.matchType] }; }).filter(m => !/undefined/.test(m.matchId));
  const demo = !!SS.getItem('dpcDemo'), who = () => { try { return JSON.parse(L.getItem('dpcPlayerSession')).name; } catch (e) {} }, ME = demo ? OWN?.player.name || 'Aarav Sood' : who() || 'You', on = () => SS.getItem('dpcDemo');
  const leave = () => ['dpcDemo', 'dpcDemoMe', 'dpcDemoAsk', 'dpcDemoG', 'dpcBoards', 'dpcDemoSeen', 'dpcDemoRsvp'].forEach(k => SS.removeItem(k));
  // the saved login on this phone is hidden while sample data shows, never changed
  const SP = Storage.prototype, { getItem, setItem, removeItem } = SP, mine = (s, k) => s === L && on() && /^dpc/.test(k);
  if (demo && !OWN) window.DPC_SAMPLE = true; // their own view: other players' profiles as in the real app
  SP.getItem = function (k) { return !mine(this, k) ? getItem.call(this, k) : k === 'dpcDashKey' ? 'sample' : k === 'dpcPlayerSession' ? JSON.stringify({ name: ME }) : k === 'dpcAppSeen' ? SS.getItem('dpcDemoSeen') : k === 'dpcPlayerPhone' ? '9800000000' : k === 'dpc_rsvpd_v3' ? SS.getItem('dpcDemoRsvp') || '{"ev0":{"status":"confirmed"}}' : null; };
  SP.setItem = function (k, v) { if (!mine(this, k)) return setItem.call(this, k, v); if (k === 'dpcAppSeen') SS.setItem('dpcDemoSeen', v); if (k === 'dpc_rsvpd_v3') SS.setItem('dpcDemoRsvp', v); };
  SP.removeItem = function (k) { if (!mine(this, k)) return removeItem.call(this, k); if (k === 'dpcDashKey') { leave(); setTimeout(() => location.reload(), 50); } };

  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const now = Date.now(), iso = h => new Date(now - h * 36e5).toISOString(), day = n => new Date(now + n * 864e5 + 198e5).toISOString().slice(0, 10);
  const long = n => { const d = new Date(now + n * 864e5); return `${String(d.getDate()).padStart(2, '0')} ${d.toLocaleDateString('en-GB', { month: 'short' }).slice(0, 3)} ${d.getFullYear()}`; };
  // ── people: name, rating, points ──
  const BP = [['Ishaan Wadhwa', 3.72, 184], ['Tara Bhasin', 3.55, 171], ['Dhruv Ahluwalia', 3.61, 156], ['Naina Sethi', 3.38, 139], [ME, 3.47, 128], ['Veer Chadha', 3.41, 121], ['Reyansh Kohli', 3.52, 113], ['Mira Dutta', 3.29, 106], ['Zorawar Gill', 3.35, 98], ['Anika Suri', 3.18, 91], ['Yuvraj Bedi', 3.26, 84], ['Sara Lamba', 3.09, 77], ['Kunal Mahajan', 3.31, 69], ['Diya Oberoi', 3.02, 58], ['Arnav Puri', 3.14, 46], ['Rhea Talwar', 2.98, 39], ['Samar Grover', 3.05, 27], ['Myra Vohra', 2.91, 18]];
  const FS = ['Vihaan Tandon', 'Kiara Nayyar', 'Aditi Marwah', 'Rudra Sabharwal', 'Pranav Kakkar', 'Inaya Rekhi', 'Neel Bajwa', 'Tanya Sodhi', 'Laksh Uppal', 'Jiya Anand', 'Manav Dhingra', 'Avni Chopra'].map((n, i) => [n, +(2.86 - i * .05 + (i % 3) * .03).toFixed(2), 142 - i * 11]);
  const NP = ['Kabir Malhotra', 'Aisha Kapoor', 'Rohan Mehra', 'Leela Khurana', 'Jai Bindra', 'Nitya Sarin', 'Om Wahi', 'Zara Luthra', 'Parth Vij', 'Ira Sachdev'].map((n, i) => [n, +(4.62 - i * .07 + (i % 2) * .04).toFixed(2), 118 - i * 10]);
  const table = P => { const am = [], tm = [], all = P.map(([n, r, s], i) => {
    const me = n === ME, a = me ? 11 : Math.max(1, 15 - i + int(-2, 2)), t = me ? 7 : Math.max(1, 9 - (i >> 1) + int(-1, 1)), w = me ? 5 : Math.round(t * Math.max(.2, .8 - i * .04)), ts = Math.round(s * .4);
    am.push({ 'Player Name': n, Score: s - ts, Rating: r, MP: a, Verified: i < 9 }); tm.push({ 'Player Name': n, Score: ts, Rating: r, MP: t, won: w, Loss: t - w, 'F Pts': w * 6 + (t - w) * 4, 'A pts': w * 3 + (t - w) * 6, Verified: i < 9 });
    return { Name: n, Score: s, Rating: r, 'Matches played': a + t, 'Win rate': w / t, Verified: i < 9, Reliability: me ? 73 : Math.min(88, 14 + (a + t) * 3) }; });
    const by = l => l.sort((x, y) => y.Score - x.Score); return [by(all), by(tm), by(am)]; };
  const B = [[BP, 'breakPoint', 'breakPointOverall', 'breakPointTournament', 'breakPointAmericano'], [FS, 'firstServe', 'rankings', 'tournamentScores', 'firstServe'], [NP, 'netPositive', 'netPositiveOverall', 'netPositiveTournament', 'netPositiveAmericano']]
    .map(([P, source, a, t, m]) => { const [x, y, z] = table(P); return { source, payload: { [a]: x, [t]: y, [m]: z } }; });
  const GIRLS = new Set('Tara,Naina,Mira,Anika,Sara,Diya,Rhea,Myra,Kiara,Aditi,Inaya,Tanya,Jiya,Avni,Aisha,Leela,Nitya,Zara,Ira'.split(','));
  B.forEach(b => Object.values(b.payload)[0].forEach(r => r.Girls = GIRLS.has(r.Name.split(' ')[0])));
  B.push({ source: 'matchPoint', payload: { players: ['Armaan Seth', 'Karan Vohra', 'Dev Nanda', 'Sahil Batra', 'Nakul Jain', 'Rishi Arora'].map((name, i) => ({ name, rating: +(4.8 - i * .1).toFixed(2), score: 64 - i * 7, matchesPlayed: 9 - i })) } },
    { source: 'noida', payload: { data: ['Madhur Tyagi', 'Rohit Bhati', 'Isha Chauhan', 'Aman Rana', 'Pooja Nagar', 'Kartik Sharma', 'Neha Gautam'].map((playerName, i) => ({ playerName, rating: +(3.4 - i * .08).toFixed(2), score: 42 - i * 5, mp: 7 - (i >> 1) })) } });
  const RATE = Object.fromEntries([...BP, ...FS, ...NP].map(p => [p[0], p[1]])), pals = BP.map(p => p[0]).filter(n => n !== ME);

  // ── your matches: 11 americanos, 7 tournament matches, 2 friendlies ──
  const M = [], some = n => [...pals].sort(() => rnd() - .5).slice(0, n), six = t => { const o = Array(5).fill(0).map(() => Math.round(t / 6) + int(-3, 3)); return [...o, t - o.reduce((a, b) => a + b)].join(', '); };
  [3, 1, 5, 2, 4, 1, 6, 3, 2, 5, 7].forEach((rank, i) => { const top = 104 + int(0, 8), tot = r => top - (r - 1) * 5, opp = some(7);
    M.push({ date: long(-4 - i * 14), rank, total: tot(rank), venue: 'Breakpoint', matchId: 'BPAM0' + (32 - i * 2), matchType: 'Americano', playerName: ME, roundScores: six(tot(rank)), opponents: [1, 2, 3, 4, 5, 6, 7, 8].filter(r => r !== rank).map((r, j) => ({ rank: r, total: tot(r), rating: RATE[opp[j]], playerName: opp[j], roundScores: six(tot(r)) })) }); });
  ['6-3', '6-4', '5-6', '6-2', '6-5', '3-6', '6-4'].forEach((score, i) => { const [p, a, b] = some(3); M.push({ date: long(-7 - (i >> 1) * 35), venue: 'Breakpoint', matchId: 'BPTM0' + (58 - i), matchType: 'Tournament', playerName: ME, partner: p, opp1: a, opp2: b, score, result: +score[0] > +score[2] ? 'W' : 'L' }); });
  [['W', -2, ['Tara Bhasin', 'Veer Chadha', 'Mira Dutta']], ['L', -12, ['Naina Sethi', 'Zorawar Gill', 'Reyansh Kohli']]].forEach(([result, d, [p, a, b]], i) => M.push({ date: long(d), venue: 'Breakpoint', matchId: 'BPPM00' + (4 - i), matchType: 'Personal', playerName: ME, partner: p, opp1: a, opp2: b, score: '', result }));
  const pts = (a, b, dp) => Array.from({ length: 22 }, (_, i) => { const d = new Date(now - (21 - i) * 7 * 864e5); return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}, ${(a + (b - a) * i / 21 + Math.sin(i * .9) * (b < a ? 1 : .035)).toFixed(dp)}`; }).join('; ');
  const DASH = OWN || { player: { name: ME, venue: 'Breakpoint', rating: 3.47, ratingHistory: pts(3.08, 3.47, 2), rankingHistory: pts(16, 5, 0) }, matches: M };

  const others = {};
  function view(n) {
    if (others[n]) return others[n]; const b = B.find(b => Object.values(b.payload)[0].some(r => r.Name === n)); if (!b) return null;
    seed = [...n].reduce((a, c) => a * 31 + c.charCodeAt(0) & 0xffffff, 7) + 1; for (let i = 0; i < 5; i++) rnd();
    const [all, tm, am] = Object.values(b.payload), f = l => l.find(r => (r.Name || r['Player Name']) === n), t = f(tm), a = f(am), rk = all.indexOf(f(all)) + 1, R = f(all).Rating, names = all.map(r => r.Name).filter(x => x !== n);
    const [venue, code] = { breakPoint: ['Breakpoint', 'BP'], firstServe: ['First Serve', 'FS'], netPositive: ['Net Positive', 'NP'] }[b.source], pick = c => { const l = [...names]; return Array.from({ length: c }, () => l.splice(int(0, l.length - 1), 1)[0]); }, X = [];
    for (let i = 0; i < a.MP; i++) { const rank = Math.min(8, Math.max(1, Math.ceil(rk / 2) + int(-2, 3))), top = 104 + int(0, 8), tot = r => top - (r - 1) * 5, o = pick(7); X.push([4 + i * 11, { date: long(-4 - i * 11), rank, total: tot(rank), venue, matchId: code + 'AM0' + (32 - i), matchType: 'Americano', playerName: n, roundScores: six(tot(rank)), opponents: [1, 2, 3, 4, 5, 6, 7, 8].filter(r => r !== rank).map((r, j) => ({ rank: r, total: tot(r), rating: RATE[o[j]], playerName: o[j] })) }]); }
    for (let i = 0; i < t.MP; i++) { const W = (i * t.won) % t.MP < t.won, [p, x, y] = pick(3); X.push([7 + i * 17, { date: long(-7 - i * 17), venue, matchId: code + 'TM0' + (58 - i), matchType: 'Tournament', playerName: n, partner: p, opp1: x, opp2: y, score: W ? '6-' + int(2, 5) : int(2, 5) + '-6', result: W ? 'W' : 'L' }]); }
    return others[n] = { player: { ratingHistory: pts(R - .32, R, 2), rankingHistory: pts(Math.min(all.length, rk + 6), rk, 0) }, matches: X.sort((p, q) => p[0] - q[0]).map(q => q[1]) };
  }

  // ── games players added, and open games ──
  const S = (seat, name, o = {}) => ({ seat, name, rating: RATE[name] ?? null, has_phone: true, member: true, answer: null, answered_at: null, ...o });
  const game = (code, o, names, you) => ({ code, status: 'open', rounds: null, time: null, place: null, rmin: null, rmax: null, you, my_rating: OWN ? OWN.player.rating : 3.47, added_by: names[0], seats: names.map((n, i) => S(i + 1, n)), ...o });
  let G; try { G = JSON.parse(SS.getItem('dpcDemoG')); } catch (e) {}
  if (!G) { G = [
    game('s1', { status: 'pending', date: day(0), rounds: [{ a: [1, 2], b: [3, 4], sets: [[4, 6], [7, 5], [8, 10]] }], scored_at: iso(1), scored_by_seat: 1 }, ['Veer Chadha', 'Mira Dutta', ME, 'Tara Bhasin'], 3),
    game('s2', { date: day(1), time: '7 PM', place: 'South Ex', rmin: 3, rmax: 3.9 }, [ME, 'Naina Sethi', 'Dhruv Ahluwalia'], 1),
    game('s3', { status: 'confirmed', date: day(-2), rounds: [{ a: [1, 2], b: [3, 4], sets: [[6, 2], [5, 7], [6, 4]] }], scored_at: iso(47), scored_by_seat: 1, confirmed_by: 'Veer Chadha', confirmed_at: iso(3) }, [ME, 'Tara Bhasin', 'Veer Chadha', 'Mira Dutta'], 1),
    game('s4', { status: 'confirmed', date: day(-12), rounds: [{ a: [1, 2], b: [3, 4], sets: [[6, 4], [3, 6], [7, 5]] }], scored_at: iso(280), scored_by_seat: 1, confirmed_at: iso(256), auto: true }, ['Zorawar Gill', 'Reyansh Kohli', ME, 'Naina Sethi'], 3),
    game('s5', { date: day(3), time: '9 PM', place: 'RK Puram', rmin: 3, rmax: 4 }, ['Ishaan Wadhwa', 'Anika Suri', ME], 3),
    game('s6', { status: 'pending', date: day(-1), rounds: [{ a: [1, 2], b: [3, 4], sets: [[7, 5], [6, 3]] }], scored_at: iso(14), scored_by_seat: 1 }, [ME, 'Reyansh Kohli', 'Yuvraj Bedi', 'Sara Lamba'], 1),
    game('o1', { listed: 1, date: day(1), time: '8:30 PM', place: 'RK Puram', rmin: 3, rmax: 3.8 }, ['Reyansh Kohli', 'Anika Suri', 'Yuvraj Bedi'], null),
    game('o2', { listed: 1, date: day(2), time: '7 AM', place: 'South Ex' }, ['Diya Oberoi', 'Samar Grover'], null),
    game('o3', { listed: 1, date: day(4), time: '6 PM', place: 'South Ex', rmin: 4, rmax: 5 }, ['Kabir Malhotra', 'Aisha Kapoor'], null),
    game('o4', { listed: 1, date: day(5), time: '9 PM', place: 'RK Puram', rmin: 3 }, ['Ishaan Wadhwa'], null)];
    Object.assign(G[2].seats[2], { answer: 'yes', answered_at: iso(3) }); }
  const next = (wd, w = 0) => { const d = (wd - new Date(day(0)).getUTCDay() + 7) % 7; return (d || 7) + w * 7; };
  const EV = [['DPC Sunday // Intermediate 3.0+', next(0), '16:00', '19:00', 'South Ex', '2200', 16, 11], ['DPC Sunday // Lower Intermediate 2.4 - 3.0', next(0), '19:00', '22:00', 'South Ex', '2200', 16, 16], ['Americano Thursday // Intermediate 3.0+', next(4), '20:30', '22:30', 'RK Puram', '1800', 12, 7], ['DPC Sunday // Tournament, fixed partners', next(0, 1), '16:00', '20:00', 'South Ex', '2500', 24, 9]]
    .map(([title, d, startTime, endTime, location, cost, totalSlots, n], i) => ({ e: { id: 'ev' + i, title, date: day(d), startTime, endTime, location, cost, totalSlots, game: 'Padel' }, r: Array.from({ length: n }, () => ({ eventId: 'ev' + i, status: 'confirmed' })) }));

  // ── answers what Supabase would ──
  const J = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'Content-Type': 'application/json' } }), no = m => J({ message: m }, 400);
  const RPC = {
    account_delete: () => null,
    dashboard_for: () => DASH, pg_mine: () => G.filter(g => g.you), pg_open: () => G.filter(g => g.listed && !g.you && g.seats.length < 4).sort((a, b) => a.date.localeCompare(b.date)),
    player_view: a => view(a.n), pg_view: (a, g) => g, pg_search: async a => { const R = OWN ? await people() : RATE; return Object.keys(R).filter(n => n !== ME && n.toLowerCase().includes(a.q.toLowerCase())).slice(0, 8).map(n => ({ name: n, rating: R[n] })); },
    pg_create: ({ g }) => { const c = 'n' + Date.now().toString(36); G.unshift({ ...game(c, {}, [ME], 1), date: g.date, time: g.time || null, place: g.place || null, rmin: g.rmin ?? null, rmax: g.rmax ?? null, rounds: g.rounds || null, status: g.rounds ? 'pending' : 'open', scored_at: g.rounds ? iso(0) : null, scored_by_seat: g.rounds ? 1 : null, seats: [S(1, ME), ...g.seats.map(s => S(s.seat, s.name, { member: s.member, has_phone: s.member || !!s.phone }))] }); return c; },
    pg_list: (a, g) => { g.listed = 1; return null; }, pg_join: (a, g) => { g.seats.push(S(a.seat_no, ME)); g.you = a.seat_no; g.kept = true; return g; },
    pg_score: (a, g) => Object.assign(g, { rounds: a.rounds, status: 'pending', scored_at: iso(0), scored_by_seat: g.you }),
    pg_answer: (a, g) => { g.kept = true; Object.assign(g.seats.find(s => s.seat === g.you), { answer: a.ok ? 'yes' : 'no', answered_at: iso(0) }); return Object.assign(g, a.ok ? { status: 'confirmed', confirmed_by: ME, confirmed_at: iso(0) } : { status: 'disputed', note: a.note }); },
    pg_correct: (a, g) => Object.assign(g, { was: g.rounds, rounds: a.rounds, note: a.note, scored_by_seat: g.you, scored_at: iso(0) }),
    pg_delete: (a, g) => { G = G.filter(x => x !== g); return null; }, pg_leave: (a, g) => { g.seats = g.seats.filter(s => s.seat !== g.you); g.you = null; return null; } };
  // the same games for a real login, marked as samples
  let X; if (!demo) { try { X = JSON.parse(SS.getItem('dpcSmp2')); } catch (e) {}
    X = X || [...[['RK Puram', 1, '8:30 PM', 3], ['South Ex', 2, '7 AM', 2], ['South Ex', 4, '6 PM', 2], ['RK Puram', 5, '9 PM', 1]].map(([p, d, time, n], i) => ({ ...game('smp' + i, { date: day(d), time, place: p }, pals.slice(i * 3, i * 3 + n), null), sample: true, my_rating: null })),
      ...G.filter(g => ['s1', 's2', 's5', 's6', 's3'].includes(g.code)).map(g => ({ ...g, code: 'smp-' + g.code, sample: true, my_rating: null }))]; }
  const real = window.fetch;
  // real names for the player search in their own view, from the public leaderboard
  let PPL; const SBU = 'https://zruqzybdpniofxbcwuat.supabase.co', SBK = 'sb_publishable_O5kl7By_s23gMXNULck-yw_cksU-9Oy';
  const people = () => PPL ||= real(SBU + '/rest/v1/leaderboard_cache?source=in.(breakPoint,firstServe)&select=payload', { headers: { apikey: SBK, Authorization: 'Bearer ' + SBK } }).then(r => r.json()).then(l => Object.fromEntries(l.flatMap(x => x.payload.breakPointOverall || x.payload.rankings || []).map(r => [r.Name, +r.Rating || null]))).catch(() => { PPL = null; return {}; });
  window.fetch = async (u, o) => {
    const url = String(u?.url || u);
    // Coaching: real coaches, sample times. Requests never leave the test site.
    if (/script\.google\.com/.test(url) && /\/coaching\//.test(location.pathname)) return J(o?.method === 'POST' ? { success: true } : []);
    if (url.includes('coaching_cache')) {
      const r = await real(u, o); if (!r.ok) return r;
      const l = await r.json(), g = k => l.find(x => x.source === k), c = g('coaches')?.payload || [], at = g('locations')?.payload || [], sl = g('slots'), op = g('open_sessions');
      if (sl && !sl.payload.length && c.length && at.length) {
        sl.payload = c.flatMap((x, a) => [1, 2, 3, 5, 6, 8].flatMap(n => ['07:00', '08:00', '18:00', '19:00'].filter((_, i) => (i + n + a) % 3).map((t, i) => ({ id: a + '-' + n + '-' + t, coach_id: x.id, location_id: at[(n + a) % at.length].id, date: day(n), start_time: t, end_time: t, level: '', status: 'open', signups: (n + i) % 5 === 0 ? 3 : 0 }))));
        if (op) op.payload = [{ coach_id: c[0].id, coach_name: c[0].name, location_id: at[0].id, location_name: at[0].name, date: day(2), start_time: '18:00', session_type: '1:3', spots_left: 2 }];
      }
      return J(l);
    }
    const fake = /rsvp_inbox/.test(url) ? J(null, 201) : /"(add|remove)RSVP"/.test(o?.body || '') ? J({ ok: true, data: {} }) : null;
    if (fake && (on() || /"event_?id":"ev\d"/i.test(o.body))) { await new Promise(r => setTimeout(r, 400)); return fake; }
    if (!on()) {
      const f = (url.match(/rpc\/(\w+)/) || [])[1], a = f && o?.body ? JSON.parse(o.body) : {}, g = a.c && X.find(x => x.code === a.c), save = () => SS.setItem('dpcSmp2', JSON.stringify(X));
      if (g) { if (f === 'pg_leave' || f === 'pg_delete') { X.splice(X.indexOf(g), 1); save(); return J(null); } const v = RPC[f](a, g); save(); return J(v); }
      const r = await real(u, o);
      if (f === 'pg_open') { const l = r.ok ? await r.clone().json().catch(() => []) : []; return l.length || r.status === 400 ? r : J(X.filter(g => !g.you)); }
      // one sample for each kind of game this player doesn't have yet
      if (f === 'pg_mine' && r.ok) { X.forEach(g => { if (g.you) g.seats.find(s => s.seat === g.you).name = who() || 'You'; }); const l = await r.json(), kind = g => g.status === 'pending' ? (g.you === g.scored_by_seat ? 'wait' : 'check') : g.status, have = new Set(l.map(kind)); return J([...X.filter(g => g.you && (g.kept || !have.has(kind(g)))), ...l]); }
      if (url.includes('games_cache') && r.ok) { const l = await r.json(), e = l.find(x => x.source === 'events'), q = l.find(x => x.source === 'rsvps'); if (e && q && !e.payload.some(x => x.date >= day(0) && x.game !== 'League')) { e.payload.push(...EV.map(x => ({ ...x.e, sample: true }))); q.payload.push(...EV.flatMap(x => x.r)); } return J(l); }
      return r;
    }
    if (new URL(url, location).origin === location.origin || /^(data|blob):/.test(url)) return real(u, o);
    await new Promise(r => setTimeout(r, 250));
    const f = (url.match(/rpc\/(\w+)/) || [])[1];
    if (RPC[f]) { const a = JSON.parse(o.body), g = G.find(x => x.code === a.c); if (a.c && !g) return no("This game link doesn't work any more."); const r = await RPC[f](a, g); SS.setItem('dpcDemoG', JSON.stringify(G)); return J(r); }
    if (url.includes('leaderboard_cache')) return OWN ? real(u, o) : J(B);
    if (url.includes('games_cache')) return J([{ source: 'events', payload: EV.map(x => x.e) }, { source: 'rsvps', payload: EV.flatMap(x => x.r) }]);
    return no('Sample data: nothing is sent.');
  };
  if (!demo) return;
  if (SS.getItem('dpcDemoAsk') && !OWN) addEventListener('DOMContentLoaded', async () => {
    const code = SS.getItem('dpcDemoAsk');
    document.body.insertAdjacentHTML('beforeend', `<form class="ask"><style>.ask{position:fixed;inset:0;z-index:99;background:#0b0b0d;color:#fff;display:flex;flex-direction:column;justify-content:center;gap:14px;padding:28px max(28px,calc(50vw - 180px));font:500 16px/1.4 system-ui,-apple-system,sans-serif}.ask h1{font:700 30px/1.15 system-ui,-apple-system,sans-serif;margin:0 0 6px}.ask input,.ask button{width:100%;box-sizing:border-box;min-height:54px;border:0;border-radius:16px;padding:0 18px;font:600 18px system-ui,-apple-system,sans-serif}.ask input{background:#1d1d21;color:#fff}.ask button{background:#3b66f0;color:#fff;text-align:center}.ask p{margin:0;min-height:22px;color:#ffb4a2}</style>
      <h1>DPC app preview</h1><label for="askp">Your phone number</label><input id="askp" type="tel" inputmode="tel" autocomplete="tel" placeholder="98xxxxxxxx"><button>Open</button><p role="alert"></p></form>`);
    const f = document.querySelector('.ask'), [i, b, m] = [f.querySelector('input'), f.querySelector('button'), f.querySelector('p')];
    if (code.length === 32) { // private link: open it, and only ask for the number if that fails
      const rest = [...f.children].slice(2); rest.forEach(x => x.hidden = x !== m); f.querySelector('h1').textContent = 'Opening';
      try { const a = await (await real(SBU + '/rest/v1/rpc/wrapped_shared', { method: 'POST', headers: { apikey: SBK, Authorization: 'Bearer ' + SBK, 'Content-Type': 'application/json' }, body: JSON.stringify({ t: code }) })).json();
        if (a?.player) { a.player.rating = (await people())[a.player.name] ?? null; SS.setItem('dpcDemoMe', JSON.stringify({ link: 1, player: a.player, matches: a.matches })); return location.reload(); } } catch (x) {}
      f.querySelector('h1').textContent = 'DPC app preview'; rest.forEach(x => x.hidden = false); }
    f.onsubmit = async e => { e.preventDefault(); const phone = i.value.replace(/\D/g, '').slice(-10); if (phone.length < 10) return m.textContent = 'Enter your 10-digit number.';
      b.disabled = true; b.textContent = 'Opening'; m.textContent = '';
      try { const a = await (await real('https://script.google.com/macros/s/AKfycbxBKSqH8hrrf_8K55R1jOZm8g7tY4phD0pL_dSLgV3_0eSaI05kMGGAur5EhWDLCSyN/exec', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ action: 'wrapped', phone }) })).json();
        if (a.player) { a.matches.forEach(x => delete x.phone); SS.removeItem('dpcDemoG'); SS.removeItem('dpcBoards'); SS.setItem('dpcDemoMe', JSON.stringify({ player: a.player, matches: a.matches })); return location.reload(); }
        m.textContent = a.success ? 'No DPC games on this number yet.' : a.message; } catch (x) { m.textContent = 'That didn\u2019t load. Try again.'; }
      b.disabled = false; b.textContent = 'Open'; };
  });
  navigator.sendBeacon = () => true;

  // ── what would leave the sample: say so instead ──
  addEventListener('click', e => { if (on() && e.target.closest?.('#gWa,#gQr,#gCopy,a[href*="wa.me"]')) { e.preventDefault(); e.stopPropagation(); alert('This is sample data, so there is nothing real to open or send here.'); } }, true);
  if (/\/(wrapped|play|coaching)\//.test(location.pathname)) return;
  addEventListener('DOMContentLoaded', () => { document.head.insertAdjacentHTML('beforeend', '<style>.demo{position:absolute;top:calc(20px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:4;min-height:44px;padding:0 15px;border:0;border-radius:22px;background:rgba(20,20,22,.72);color:#fff;font:600 13px system-ui,-apple-system,sans-serif;white-space:nowrap;box-shadow:inset 0 0 0 .5px #ffffff40;transition:opacity .2s}body:has(.hd,.ttl.on,.note.on,.dim.on) .demo{opacity:0;pointer-events:none}@media(max-width:345px){.demo{font-size:12px;padding:0 11px}}</style>');
    const b = document.createElement('button'); b.className = 'demo'; b.textContent = OWN ? 'Preview. Log in' : 'Sample. Log in'; b.onclick = () => { leave(); location.href = '../app/?real#login'; }; document.body.append(b);
    document.addEventListener('scroll', e => { if (e.target.id === 'view') b.style.visibility = e.target.scrollTop > 20 ? 'hidden' : ''; }, true); });
})();
