/* Afterglow tools - everything runs in the visitor's browser, nothing is sent anywhere. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var rnd = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function bars(list) { return '<div class="bars">' + list.map(function (x) { return '<div class="brow"><span>' + esc(x[0]) + '</span><div class="btrack"><i style="width:' + x[1] + '%"></i></div><b>' + x[1] + '%</b></div>'; }).join('') + '</div>'; }
  function opts(list, id) { return '<select id="' + id + '">' + list.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select>'; }

  var TOOLS = {};

  /* ---------- Love calculator ---------- */
  TOOLS.love = function (root) {
    root.innerHTML = '<div class="tbox"><label>Your name<input id="n1" maxlength="30" placeholder="e.g. Alex" autocomplete="off"></label>' +
      '<label>Their name<input id="n2" maxlength="30" placeholder="e.g. Sam" autocomplete="off"></label>' +
      '<button class="btn" id="go">Calculate love score</button><div id="out" class="out" aria-live="polite"></div>' +
      '<p class="fine">Just for fun. Real relationships are built on communication, respect and time.</p></div>';
    $('#go').onclick = function () {
      var a = $('#n1').value.trim().toLowerCase(), b = $('#n2').value.trim().toLowerCase();
      var out = $('#out');
      if (!a || !b) { out.innerHTML = '<p class="warn">Please enter both names.</p>'; return; }
      var k = [a, b].sort().join('|'), score = 45 + (hash(k) % 55);
      var parts = ['Chemistry', 'Communication', 'Trust', 'Long-term potential'].map(function (n, i) { return [n, clamp(score + (hash(k + i) % 31) - 15, 30, 100)]; });
      var v = score >= 90 ? 'A rare spark! You two could be a seriously strong match.' : score >= 75 ? 'A great match. Keep communicating and enjoy the ride.' : score >= 60 ? 'Good potential. Shared effort and honesty will make it shine.' : 'Opposites can work too. Patience and curiosity are your best tools.';
      out.innerHTML = '<div class="score">' + score + '%</div><p class="verdict">' + v + '</p>' + bars(parts) +
        '<p class="fine">Try another pair, or check your <a href="zodiac-compatibility.html">zodiac compatibility</a>.</p>';
    };
  };

  /* ---------- Zodiac compatibility ---------- */
  var SIGNS = [['Aries', 'Fire'], ['Taurus', 'Earth'], ['Gemini', 'Air'], ['Cancer', 'Water'], ['Leo', 'Fire'], ['Virgo', 'Earth'], ['Libra', 'Air'], ['Scorpio', 'Water'], ['Sagittarius', 'Fire'], ['Capricorn', 'Earth'], ['Aquarius', 'Air'], ['Pisces', 'Water']];
  var ELT = {
    'Fire-Fire': ['86', 'Two fire signs create passion and energy. You motivate each other, but watch for competition and short tempers.'],
    'Earth-Earth': ['86', 'Two earth signs build steady, loyal bonds. Security comes easily, so remember to add surprises and fun.'],
    'Air-Air': ['86', 'Two air signs share brilliant conversation and curiosity. Make time for deep feelings, not just ideas.'],
    'Water-Water': ['88', 'Two water signs connect emotionally on a deep level. Keep some balance so moods do not overwhelm you.'],
    'Air-Fire': ['84', 'Air feeds fire. This pair is lively, adventurous and full of ideas, as long as you both stay honest.'],
    'Earth-Water': ['84', 'Earth and water nourish each other. Calm, caring and practical, this pair grows well over time.'],
    'Earth-Fire': ['58', 'Fire wants action, earth wants stability. With patience, you balance each other, but expect different speeds.'],
    'Air-Water': ['60', 'Air thinks, water feels. Good listening bridges the gap between logic and emotion.'],
    'Fire-Water': ['48', 'Fire and water can steam or fizzle. It takes real effort and understanding, but contrast can be exciting.'],
    'Air-Earth': ['52', 'Air is flexible, earth is grounded. You learn a lot from each other if you respect your different styles.']
  };
  TOOLS.zodiac = function (root) {
    var o = SIGNS.map(function (s, i) { return [i, s[0]]; });
    root.innerHTML = '<div class="tbox"><label>Your sign' + opts(o, 's1') + '</label><label>Their sign' + opts(o, 's2') + '</label>' +
      '<button class="btn" id="go">Check compatibility</button><div id="out" class="out" aria-live="polite"></div>' +
      '<p class="fine">Astrology is for entertainment only and not a guide for real decisions.</p></div>';
    $('#s2').value = '6';
    $('#go').onclick = function () {
      var i = +$('#s1').value, j = +$('#s2').value, A = SIGNS[i], B = SIGNS[j];
      var key = [A[1], B[1]].sort().join('-'), base = +ELT[key][0];
      if (Math.abs(i - j) === 6) base += 8;
      var h = hash([A[0], B[0]].sort().join('|')), score = clamp(base + (h % 9) - 4, 35, 98);
      var parts = [['Love', clamp(score + (h % 11) - 5, 30, 100)], ['Communication', clamp(score + ((h >> 3) % 13) - 6, 30, 100)], ['Trust', clamp(score + ((h >> 5) % 13) - 6, 30, 100)], ['Fun together', clamp(score + ((h >> 7) % 15) - 7, 30, 100)]];
      $('#out').innerHTML = '<h3>' + A[0] + ' + ' + B[0] + '</h3><div class="score">' + score + '%</div><p class="verdict">' + ELT[key][1] + '</p>' + bars(parts) +
        '<p class="fine">Read more: <a href="zodiac/' + A[0].toLowerCase() + '.html">' + A[0] + '</a> &middot; <a href="zodiac/' + B[0].toLowerCase() + '.html">' + B[0] + '</a></p>';
    };
  };

  /* ---------- Quiz engine ---------- */
  function quiz(root, cfg) {
    var i = 0, ans = [];
    function show() {
      if (i >= cfg.q.length) return done();
      var q = cfg.q[i];
      root.innerHTML = '<div class="tbox"><div class="prog"><i style="width:' + Math.round(i / cfg.q.length * 100) + '%"></i></div><p class="fine">Question ' + (i + 1) + ' of ' + cfg.q.length + '</p><h3>' + esc(q[0]) + '</h3>' +
        q[1].map(function (a, n) { return '<button class="opt" data-n="' + n + '">' + esc(a[0]) + '</button>'; }).join('') + '</div>';
      root.querySelectorAll('.opt').forEach(function (b) { b.onclick = function () { ans.push(q[1][+b.dataset.n][1]); i++; show(); window.scrollTo({ top: root.offsetTop - 80, behavior: 'smooth' }); }; });
    }
    function done() {
      var r = cfg.result(ans);
      root.innerHTML = '<div class="tbox"><p class="fine">Your result</p><h3 class="rtitle">' + esc(r.title) + '</h3><p class="verdict">' + esc(r.desc) + '</p>' +
        (r.tips ? '<ul class="tips">' + r.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
        '<button class="btn" id="again">Take it again</button></div>';
      $('#again').onclick = function () { i = 0; ans = []; show(); };
    }
    show();
  }

  TOOLS.style = function (root) {
    var R = 'R', A = 'A', F = 'F', L = 'L';
    quiz(root, {
      q: [
        ['Your ideal Saturday night?', [['A candlelit dinner', R], ['Trying something completely new', A], ['Seeing where the night takes me', F], ['A cosy night in with someone I trust', L]]],
        ['How do you show affection?', [['Notes, gifts and romantic gestures', R], ['Surprise trips and activities', A], ['Hugs, humour and spontaneity', F], ['Being reliable and helping out', L]]],
        ['What do you notice first in someone?', [['Chemistry and eye contact', R], ['Energy and confidence', A], ['Independence and originality', F], ['Kindness and honesty', L]]],
        ['After a disagreement, you usually...', [['Talk it through emotionally', R], ['Cool off, then fix it fast', A], ['Take space and come back later', F], ['Look for a fair compromise', L]]],
        ['Dream holiday?', [['Paris or Venice for two', R], ['A mountain trek or road trip', A], ['A flight with no plan', F], ['A familiar beach with family', L]]],
        ['Your texting style?', [['Long, heartfelt messages', R], ['Voice notes and memes', A], ['Whenever I feel like it', F], ['Clear and consistent', L]]],
        ['Biggest fear in love?', [['Losing the spark', R], ['Getting bored', A], ['Feeling trapped', F], ['Being betrayed', L]]],
        ['Pick a date-night outfit vibe', [['Elegant and polished', R], ['Sporty and cool', A], ['Unique or vintage', F], ['Classic and comfortable', L]]]
      ],
      result: function (ans) {
        var c = { R: 0, A: 0, F: 0, L: 0 }; ans.forEach(function (x) { c[x]++; });
        var k = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; })[0];
        return {
          R: { title: 'The Romantic', desc: 'You love deep connection, thoughtful gestures and meaningful moments. You give a lot of heart to the people you care about.', tips: ['Say what you need out loud instead of hoping they guess.', 'Do not rush intensity. Let trust grow with the feelings.', 'Your best match: an Anchor, who gives you the steadiness you love.'] },
          A: { title: 'The Adventurer', desc: 'You bring energy, curiosity and fun. You want a partner who will try new things with you and keep life exciting.', tips: ['Slow down sometimes: quiet evenings build closeness too.', 'Ask your partner what adventure means for them.', 'Your best match: a Free Spirit who loves to explore.'] },
          F: { title: 'The Free Spirit', desc: 'You value independence, originality and honesty. You want love that gives you room to grow instead of boxing you in.', tips: ['Communicate clearly so space does not feel like distance.', 'Share your plans early so your partner feels included.', 'Your best match: an Adventurer who respects your freedom.'] },
          L: { title: 'The Anchor', desc: 'You are loyal, dependable and caring. People feel safe with you, and you build relationships that last.', tips: ['Make room for spontaneity so routine does not take over.', 'Do not carry every burden alone, ask for help.', 'Your best match: a Romantic who values your stability.'] }
        }[k];
      }
    });
  };

  TOOLS.flags = function (root) {
    var Y = ['Yes', 1], N = ['No', 0];
    var S = ['Do they regularly check your phone, messages or social media?', 'Do they get angry or sulk when you spend time with friends or family?', 'Do they put you down or joke at your expense in front of others?', 'Do they ignore your boundaries after you have asked them to stop?', 'Do they blame you for their own behaviour or mood?', 'Do they lie about small or important things?', 'Do you feel anxious or afraid before talking to them?', 'Do they pressure you into things you do not want to do?', 'Do they control your money, your plans or where you go?', 'Does the relationship feel like constant drama?'];
    quiz(root, {
      q: S.map(function (s) { return [s, [Y, N]]; }),
      result: function (ans) {
        var n = ans.reduce(function (a, b) { return a + b; }, 0);
        if (n <= 2) return { title: 'Mostly green flags (' + n + '/10)', desc: 'Your answers suggest a mostly healthy relationship. Keep communicating openly and keep your own friends and goals.', tips: ['Check in with each other regularly.', 'Keep your independence and support network.'] };
        if (n <= 5) return { title: 'Some warning signs (' + n + '/10)', desc: 'There are patterns here worth a calm, honest conversation. One or two issues can improve if both people want to change.', tips: ['Name the specific behaviours and how they affect you.', 'Talk to a trusted friend or a counsellor.', 'Decide which boundaries are non-negotiable for you.'] };
        return { title: 'Many red flags (' + n + '/10)', desc: 'Several of these behaviours are signs of an unhealthy or controlling relationship. You deserve respect and safety.', tips: ['Talk to someone you trust and keep your support network close.', 'A counsellor or a local helpline can help you plan your next step.', 'If you ever feel unsafe, contact your local emergency number.'] };
      }
    });
  };

  /* ---------- Generators ---------- */
  var DATES = [
    ['Take a sunset walk and swap your three best photos of the day', 'free', 'out', 'romantic'], ['Cook a new recipe together from a country neither of you has visited', 'low', 'in', 'cozy'],
    ['Build a blanket fort and pick a movie from each other’s childhood', 'free', 'in', 'cozy'], ['Visit a farmers market and cook dinner from what you buy', 'low', 'out', 'fun'],
    ['Play mini golf with a small bet for the loser', 'low', 'out', 'fun'], ['Join a trivia night as a team', 'low', 'in', 'fun'], ['Try a pottery or painting class', 'mid', 'in', 'fun'],
    ['Rent bikes and ride somewhere you have never been', 'low', 'out', 'adventure'], ['Hike to a viewpoint with snacks', 'free', 'out', 'adventure'], ['Hold a board-game tournament with a snack menu', 'free', 'in', 'cozy'],
    ['Go stargazing and learn three constellations', 'free', 'out', 'romantic'], ['Visit a museum and rate your favourite pieces', 'low', 'in', 'cozy'], ['Take a cooking class together', 'mid', 'in', 'fun'],
    ['Picnic in the park with playlists you made for each other', 'low', 'out', 'romantic'], ['Karaoke night (no talent required)', 'low', 'in', 'fun'], ['Go to an open-mic or live music night', 'low', 'in', 'romantic'],
    ['Order a new cuisine and share everything', 'mid', 'in', 'fun'], ['Try an escape room', 'mid', 'in', 'adventure'], ['Take a day trip to a nearby town', 'mid', 'out', 'adventure'],
    ['Go kayaking or paddle boarding', 'mid', 'out', 'adventure'], ['Watch the sunrise with coffee', 'free', 'out', 'romantic'], ['Pick a book for each other at a bookstore and read a page aloud', 'low', 'in', 'cozy'],
    ['Go bowling', 'low', 'in', 'fun'], ['Do a dessert crawl: three places, one treat each', 'low', 'out', 'fun'], ['Take a salsa, swing or bachata class', 'mid', 'in', 'fun'],
    ['Play retro games at an arcade', 'low', 'in', 'fun'], ['Do a coffee-shop tour and rate every cup', 'low', 'out', 'cozy'], ['Have a home spa night with music and face masks', 'low', 'in', 'cozy'],
    ['Go ice skating or roller skating', 'low', 'out', 'fun'], ['Volunteer together for a few hours', 'free', 'out', 'cozy'], ['Plan a rooftop dinner with a view', 'mid', 'out', 'romantic'],
    ['Learn a new online game and play a few rounds', 'free', 'in', 'fun'], ['Wander a flea market and buy each other a ten-dollar gift', 'low', 'out', 'fun'], ['Have a movie marathon of one director', 'free', 'in', 'cozy'],
    ['Share street food at a night market', 'low', 'out', 'adventure'], ['Take a sunset boat ride', 'mid', 'out', 'romantic'], ['Write ten things you want to do together this year', 'free', 'in', 'romantic'],
    ['Try an indoor climbing gym', 'mid', 'in', 'adventure'], ['Have a candle-lit dinner at home with a shared playlist', 'low', 'in', 'romantic'], ['Wander a botanical garden and name your favourite plants', 'low', 'out', 'cozy']
  ];
  TOOLS.dates = function (root) {
    root.innerHTML = '<div class="tbox"><div class="row3"><label>Budget' + opts([['any', 'Any'], ['free', 'Free'], ['low', 'Low'], ['mid', 'Medium']], 'f1') + '</label>' +
      '<label>Setting' + opts([['any', 'Any'], ['in', 'Indoors'], ['out', 'Outdoors']], 'f2') + '</label>' +
      '<label>Vibe' + opts([['any', 'Any'], ['cozy', 'Cozy'], ['fun', 'Fun'], ['adventure', 'Adventure'], ['romantic', 'Romantic']], 'f3') + '</label></div>' +
      '<button class="btn" id="go">Give me a date idea</button><div id="out" class="out" aria-live="polite"></div></div>';
    $('#go').onclick = function () {
      var a = $('#f1').value, b = $('#f2').value, c = $('#f3').value;
      var pool = DATES.filter(function (d) { return (a === 'any' || d[1] === a) && (b === 'any' || d[2] === b) && (c === 'any' || d[3] === c); });
      var out = $('#out');
      if (!pool.length) { out.innerHTML = '<p class="warn">No idea matches all three filters. Try changing one.</p>'; return; }
      var d = rnd(pool);
      out.innerHTML = '<div class="idea">' + esc(d[0]) + '</div><p class="fine">' + d[1].toUpperCase() + ' &middot; ' + (d[2] === 'in' ? 'INDOORS' : 'OUTDOORS') + ' &middot; ' + d[3].toUpperCase() + '</p><p class="fine">Press the button again for another idea.</p>';
    };
  };

  var TD = {
    truth: {
      fun: ['What is the most embarrassing thing you have done in public?', 'What is your biggest irrational fear?', 'What is the weirdest food you actually like?', 'Which song do you secretly love?', 'What was your worst haircut?', 'What is the silliest lie you have ever told?', 'Who was your first celebrity crush?', 'What talent do you wish you had?', 'What is the worst gift you have ever received?', 'What is your most useless skill?', 'What is something you pretend to know but do not?', 'What is the strangest dream you remember?'],
      flirty: ['What was your first impression of me?', 'What is the most romantic thing someone has done for you?', 'What is the best compliment you have ever received?', 'What do you notice first when you meet someone?', 'Describe your perfect date night.', 'What is your love language?', 'What small thing instantly makes someone more attractive to you?', 'Have you ever had a crush on a friend?', 'What song would you put on our playlist?', 'What is your biggest turn-off in dating?', 'What would you change about your last date?', 'What is the best first date you can imagine?'],
      wild: ['What is the most dramatic thing you have done for love?', 'What is a secret you have never told anyone here?', 'What is the most trouble you have ever been in?', 'Which person here would you swap lives with for a week?', 'What is a rule you break all the time?', 'What is the most money you have wasted on something silly?', 'What is your most embarrassing text mishap?', 'Have you ever sent a message to the wrong person? What was it?', 'What is the worst date you have ever been on?', 'What is your guilty-pleasure show?', 'If you had to delete one app forever, which one?', 'What is the biggest risk you have ever taken?']
    },
    dare: {
      fun: ['Do your best impression of a celebrity.', 'Speak in an accent for the next three rounds.', 'Dance for 30 seconds without music.', 'Balance a spoon on your nose for 10 seconds.', 'Tell a joke and keep a straight face.', 'Do ten jumping jacks while saying the alphabet.', 'Draw a portrait of the person on your right in 30 seconds.', 'Talk without moving your lips for one minute.', 'Walk like a runway model across the room.', 'Make up a short rap about the person on your left.', 'Hum a song and let the group guess it.', 'Do your best animal impression.'],
      flirty: ['Give the person on your right a sincere compliment.', 'Write a three-line poem about someone here.', 'Hold eye contact for 20 seconds without laughing.', 'Recreate your favourite romantic movie scene with a willing partner.', 'Send a sweet message to someone you like.', 'Share your best pickup line (the cheesier the better).', 'Plan a date for two people here in 30 seconds.', 'Serenade someone for 15 seconds.', 'Describe your perfect partner in exactly five words.', 'Tell someone here what you admire about them.', 'Do a slow dance for 30 seconds with a willing partner.', 'Give your best flirty wink and keep a straight face.'],
      wild: ['Let the group choose an emoji to text to a friend of your choice.', 'Wear socks on your hands until your next turn.', 'Speak only in questions for two rounds.', 'Do your best catwalk with a pillow as a handbag.', 'Let someone style your hair for the rest of the game.', 'Say the alphabet backwards in 20 seconds.', 'Act out a movie scene without speaking while the others guess.', 'Give a dramatic one-minute speech about your favourite snack.', 'Call a friend and sing happy birthday.', 'Post a funny selfie to your story (the group picks the face).', 'Talk like a news reporter until your next turn.', 'Wear your jacket backwards until your next turn.']
    }
  };
  TOOLS.td = function (root) {
    root.innerHTML = '<div class="tbox"><div class="row3"><label>Type' + opts([['truth', 'Truth'], ['dare', 'Dare'], ['rand', 'Random']], 'f1') + '</label>' +
      '<label>Level' + opts([['fun', 'Fun'], ['flirty', 'Flirty'], ['wild', 'Wild']], 'f2') + '</label></div>' +
      '<button class="btn" id="go">Next</button><div id="out" class="out" aria-live="polite"></div>' +
      '<p class="fine">Adults 18+. Everyone should feel comfortable: skip any prompt, never pressure anyone and never drink for a dare.</p></div>';
    $('#go').onclick = function () {
      var t = $('#f1').value, l = $('#f2').value; if (t === 'rand') t = rnd(['truth', 'dare']);
      $('#out').innerHTML = '<p class="fine">' + t.toUpperCase() + ' &middot; ' + l.toUpperCase() + '</p><div class="idea">' + esc(rnd(TD[t][l])) + '</div>';
    };
  };

  var NHIE = {
    party: ['fallen asleep at a party', 'danced on a table', 'lost my phone on a night out', 'stayed out until sunrise', 'forgotten someone’s name right after meeting them', 'sung karaoke in front of strangers', 'crashed a party I was not invited to', 'taken a taxi in the wrong direction', 'laughed so hard I cried at a party', 'arrived at a party a day early', 'worn a costume to the wrong event', 'hidden from someone at a party'],
    dating: ['sent a text to the wrong person', 'been ghosted', 'ghosted someone', 'gone on a blind date', 'used a cheesy pickup line', 'checked an ex’s profile', 'been on a date that lasted under 20 minutes', 'fallen for a friend', 'pretended to like a hobby to impress someone', 'cried at a romantic movie', 'forgotten an anniversary', 'written a love letter or a love song'],
    travel: ['missed a flight or a train', 'got lost in another country', 'travelled alone', 'made a friend on a trip I still talk to', 'danced until a club closed', 'eaten something I could not identify', 'taken a spontaneous trip', 'lost my wallet on holiday', 'slept in an airport', 'sat in the wrong seat on a plane', 'learned a phrase in another language to impress someone', 'watched the sunrise after a night out']
  };
  TOOLS.nhie = function (root) {
    root.innerHTML = '<div class="tbox"><label>Category' + opts([['party', 'Party'], ['dating', 'Dating'], ['travel', 'Travel and nightlife']], 'f1') + '</label>' +
      '<button class="btn" id="go">Next statement</button><div id="out" class="out" aria-live="polite"></div>' +
      '<p class="fine">Adults 18+. Put a finger down if you have done it. Never pressure anyone to drink or to answer.</p></div>';
    $('#go').onclick = function () { $('#out').innerHTML = '<div class="idea">Never have I ever ' + esc(rnd(NHIE[$('#f1').value])) + '.</div>'; };
  };

  /* ---------- start ---------- */
  var root = document.getElementById('tool');
  if (root && TOOLS[root.dataset.tool]) TOOLS[root.dataset.tool](root);

  /* ---------- search page ---------- */
  var sb = document.getElementById('searchbox');
  if (sb) {
    var list = document.getElementById('results'), data = [];
    fetch('assets/index.json').then(function (r) { return r.json(); }).then(function (d) { data = d; run(); }).catch(function () { });
    function run() {
      var q = sb.value.trim().toLowerCase(), r = q ? data.filter(function (x) { return (x.t + ' ' + x.d + ' ' + x.c).toLowerCase().indexOf(q) > -1; }) : data;
      list.innerHTML = r.length ? r.map(function (x) { return '<a class="card" href="' + x.u + '"><span class="cat">' + esc(x.c) + '</span><h3>' + esc(x.t) + '</h3><p>' + esc(x.d) + '</p></a>'; }).join('') : '<p>No results. Try another word.</p>';
    }
    sb.addEventListener('input', run);
    var m = location.search.match(/[?&]q=([^&]+)/); if (m) sb.value = decodeURIComponent(m[1].replace(/\+/g, ' '));
  }
})();
