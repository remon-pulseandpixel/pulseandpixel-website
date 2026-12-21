// Knop op de privacypagina: bezoekcijfers uit- of aanzetten in deze browser.
(function () {
  var KEY = 'umami.disabled';
  var button = document.getElementById('stats-toggle');
  var status = document.getElementById('stats-status');
  if (!button || !status) return;
  function isOff() { return !!localStorage.getItem(KEY); }
  function show() {
    button.textContent = isOff() ? 'Tel mijn bezoek weer mee' : 'Tel mijn bezoek niet mee';
    status.textContent = isOff() ? 'Je bezoek wordt in deze browser niet meegeteld.' : '';
  }
  try { show(); } catch (e) { return; }
  button.hidden = false;
  button.addEventListener('click', function () {
    if (isOff()) localStorage.removeItem(KEY); else localStorage.setItem(KEY, '1');
    show();
  });
})();
