// interfata/pornire.js — pornește jocul după ce s-au încărcat toate filele interfeței.
(function () {
  'use strict';
  const J = globalThis.J, UI = J.ui;
  if (J.incarca()) { UI.finalVazut = J.S.terminat; UI.randeaza(true); }
  else { J.nouJoc({}); UI.randeaza(true); UI.ferJocNou(); }
})();
