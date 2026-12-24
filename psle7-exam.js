// Fomati ya PSLE (NECTA 2024), Darasa la 7: Uraia na Maadili, M/Jamii na Stadi za Kazi.
// Inatumia kazi zilizomo ndani ya index.html (callClaude, mtParseJSON, n.k.)
(function (w) {
  const P = {
    uraia: {
      jina: 'URAIA NA MAADILI', idadi: 'sita',
      umahiri: 'upendo na uzalendo 5; kujijali, kujali wengine na mazingira 5; uwajibikaji, rasilimali, sheria, ushirikiano 10; uvumilivu na kufikiri 5; uaminifu na haki 5; tofauti za kijamii na mataifa mengine 5',
      n: { mcq: 10, match: 5, fill: 5, order: 5, short: 5, last: 5 }
    },
    jamii: {
      jina: 'MAARIFA YA JAMII NA STADI ZA KAZI', idadi: 'saba',
      umahiri: 'mazingira, historia na hali ya hewa 9; utamaduni na mashujaa 8; ramani na mfumo wa jua 5; uchumi na ujasiriamali 7; usafi 2; mapishi 2; sanaa 1; masoko na fedha 1',
      n: { mcq: 15, match: 5, b3: 3, b4: 3, b5: 2, b6: 2, last: 5 }
    }
  };

  function prompt(k, topics, problems) {
    const f = P[k], n = f.n;
    let p = `Wewe ni mtunzi wa mitihani ya NECTA (PSLE) Tanzania. Andika kwa Kiswahili sanifu mtihani wa ${f.jina}, Darasa la VII, kuhusu mada hizi TU: "${topics}".
Mgawanyo wa umahiri (vipengele), ufuate kadiri mada zilizotolewa zinavyoruhusu: ${f.umahiri}.
Rudisha JSON tu, bila markdown:
"mcq": ${n.mcq} [{"q","a","b","c","d","e","ans":"A-E"}]
"match": ${n.match} [{"a":"swali/neno","b":"jibu sahihi fupi"}]
`;
    if (k === 'uraia') p += `"fill": ${n.fill} [{"q":"sentensi yenye ______","ans"}]
"order": sentensi ${n.order} zinazounda kifungu, ZIKIWA KATIKA MPANGILIO SAHIHI [{"q"}]
"short": ${n.short} [{"q","ans"}]
"passage": kifungu kifupi cha habari (maandishi)
"last": maswali ${n.last} ya kifungu hicho [{"q","ans"}]`;
    else p += `"b3": ${n.b3}, "b4": ${n.b4}, "b5": ${n.b5}, "b6": ${n.b6} vipengele vya majibu mafupi [{"q","ans"}]
"picha": maelezo mafupi ya ramani/mchoro wa kijiografia ambao mwalimu ataweka
"last": maswali ${n.last} ya ramani/mchoro huo [{"q","ans"}]`;
    if (problems) p += `\nJibu la awali lilikuwa na upungufu: ${problems.join('; ')}. Rudisha JSON kamili tena.`;
    return p;
  }

  function check(k, o) {
    const s = v => String(v == null ? '' : v).trim(), problems = [], d = {};
    const need = { mcq: ['q', 'a', 'b', 'c', 'd', 'e', 'ans'], match: ['a', 'b'], order: ['q'] };
    let score = 0;
    for (const [key, count] of Object.entries(P[k].n)) {
      d[key] = (Array.isArray(o && o[key]) ? o[key] : [])
        .filter(x => x && (need[key] || ['q', 'ans']).every(f => s(x[f]))).slice(0, count);
      score += d[key].length;
      if (d[key].length < count) problems.push(`"${key}" inahitaji ${count}, imepata ${d[key].length}`);
    }
    for (const key of k === 'uraia' ? ['passage'] : ['picha']) {
      d[key] = s(o && o[key]);
      if (!d[key]) problems.push(`"${key}" inakosekana`);
    }
    const all = [].concat(...Object.values(d).filter(Array.isArray)).map(x => Object.values(x).join(' '));
    if (sw7LooksEnglish(all)) { problems.push('andika kwa Kiswahili'); score = 0; }
    return { d, problems, score };
  }

  function build(k, d) {
    const f = P[k], R = i => romanFromIndex(i), BR = '   [      ]';
    const LINE = '______________________________________';
    const sections = [], keys = [];
    const add = (no, heading, marks, questions) =>
      sections.push({ number: no, heading, note: 'Alama ' + marks, questions });
    const short = (list, m) => list.map((x, i) => ({ roman: R(i), text: /_{3,}/.test(x.q) ? x.q : x.q + '\n' + LINE + '\n' + LINE, marks: m }));
    const ufunguo = (no, list) => keys.push('SWALI ' + no + '\n' + list.map((a, i) => R(i) + '. ' + a).join('\n'));

    add('A.1', 'SEHEMU A (ALAMA 20) — 1. Chagua herufi ya jibu sahihi', d.mcq.length,
      d.mcq.map((x, i) => ({ roman: R(i), text: x.q + BR + ['a', 'b', 'c', 'd', 'e'].map(c => '\n' + c.toUpperCase() + '. ' + x[c]).join(''), marks: 1 })));
    ufunguo(1, d.mcq.map(x => x.ans));

    const B = eng7ShuffleDifferent(d.match.map(x => x.b)), L = 'ABCDE';
    add('A.2', '2. Oanisha Orodha A na Orodha B', 5, [{ roman: '', text: 'ORODHA A', marks: 0 }]
      .concat(d.match.map((x, i) => ({ roman: R(i), text: x.a + BR, marks: 1 })),
        { roman: '', text: 'ORODHA B\n' + B.map((t, i) => L[i] + '. ' + t).join('\n'), marks: 0 }));
    ufunguo(2, d.match.map(x => L[B.indexOf(x.b)]));

    if (k === 'uraia') {
      add('A.3', '3. Jaza nafasi zilizoachwa wazi', 5, short(d.fill, 1));
      ufunguo(3, d.fill.map(x => x.ans));
      const mixed = eng7ShuffleDifferent(d.order.map(x => x.q));
      add('B.4', 'SEHEMU B (ALAMA 20) — 4. Panga sentensi zifuatazo kwa mtiririko wenye mantiki kwa kuandika 1 hadi 5', 10,
        mixed.map((t, i) => ({ roman: R(i), text: t + BR, marks: 2 })));
      ufunguo(4, mixed.map(t => String(d.order.findIndex(x => x.q === t) + 1)));
      add('B.5', '5. Jibu maswali yafuatayo kwa kifupi', 10, short(d.short, 2));
      ufunguo(5, d.short.map(x => x.ans));
      add('C.6', 'SEHEMU C (ALAMA 10) — 6. Soma kifungu kisha jibu maswali', 10,
        [{ roman: '', text: d.passage, marks: 0 }].concat(short(d.last, 2)));
      ufunguo(6, d.last.map(x => x.ans));
    } else {
      [['b3', 3], ['b4', 4], ['b5', 5], ['b6', 6]].forEach(([key, no]) => {
        add('B.' + no, (no === 3 ? 'SEHEMU B (ALAMA 20) — ' : '') + no + '. Jibu vipengele vyote kwa kifupi', d[key].length * 2, short(d[key], 2));
        ufunguo(no, d[key].map(x => x.ans));
      });
      add('C.7', 'SEHEMU C (ALAMA 10) — 7. Chunguza ramani/mchoro kisha jibu maswali', 10,
        [{ roman: '', text: '[ WEKA HAPA: ' + d.picha + ' ]', marks: 0 }].concat(short(d.last, 2)));
      ufunguo(7, d.last.map(x => x.ans));
    }
    const header = {
      lines: ['MTIHANI WA MAJARIBIO', 'DARASA LA VII', f.jina, 'MUDA: SAA 1:30'],
      instructions: ['Karatasi hii ina sehemu A, B na C zenye maswali ' + f.idadi, 'Jibu maswali yote', 'Jumla ya alama ni 50'],
      language: 'sw', assessorTable: false
    };
    return { header, examTitle: f.jina + ' — DARASA LA VII', sections, answerKey: 'MWONGOZO WA MAJIBU\n\n' + keys.join('\n\n') };
  }

  w.generatePsle7Exam = async function (subject, topics) {
    const k = /uraia/i.test(subject) ? 'uraia' : 'jamii';
    const extra = /gpt-oss/i.test(AI_MODEL) ? { reasoning_effort: 'low' } : {};
    let best = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      let raw;
      try { raw = await callClaude(prompt(k, topics, best && best.problems), 6000, extra); }
      catch (e) { if (best) break; throw e; }
      let c;
      try { c = check(k, mtParseJSON(raw).obj); } catch (e) { continue; }
      if (!best || c.score > best.score) best = c;
      if (!c.problems.length) break;
    }
    if (!best || !best.score) throw new Error('AI haikurudisha mtihani unaoeleweka. Jaribu tena.');
    const warning = best.problems.length
      ? '⚠️ Mtihani haujakamilika: ' + best.problems.join('; ') + '. Tengeneza tena.'
      : '✔️ Fomati ya PSLE (alama 50). ' + (k === 'jamii' ? 'Weka ramani/mchoro kwenye Swali 7. ' : '') + 'Hakiki kabla ya kuchapisha.';
    return { exam: build(k, best.d), warning };
  };
})(window);
