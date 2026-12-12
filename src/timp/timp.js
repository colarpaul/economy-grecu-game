// timp/ — luni, anotimpuri, ani, epoci.
(function () {
  'use strict';
  const J = globalThis.J;
  const LUNI = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
  const LUNI_SCURT = ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'noi', 'dec'];

  J.timp = {
    LUNI, LUNI_SCURT,
    anotimp(l) { return l <= 1 || l === 11 ? 'iarnă' : l <= 4 ? 'primăvară' : l <= 7 ? 'vară' : 'toamnă'; },
    iarna(l) { return l <= 2 || l >= 10; }, // luni cu hrănire la grajd (nov–mar)
    data(an, luna) { return `${LUNI[luna]} ${an}`; },
    dataScurt(an, luna) { return `${LUNI_SCURT[luna]} ${an}`; },
    epoca(an) {
      if (an < 1914) return { id: 'belle', nume: 'Belle Époque' };
      if (an < 1919) return { id: 'razboi1', nume: 'Primul Război Mondial' };
      if (an < 1939) return { id: 'interbelic', nume: 'România Mare' };
      if (an < 1946) return { id: 'razboi2', nume: 'Al Doilea Război Mondial' };
      if (an < 1990) return { id: 'comunism', nume: 'Comunismul' };
      if (an < 2007) return { id: 'tranzitie', nume: 'Tranziția' };
      if (an < 2027) return { id: 'ue', nume: 'România în UE' };
      return { id: 'viitor', nume: 'Viitor (scenarii fictive)' };
    },
  };
})();
