// Préférence de thème : amorce synchrone avant la feuille de style.
(function () {
  let theme = 'light';
  try {
    if (localStorage.getItem('camille-guyon-theme') === 'dark') theme = 'dark';
  } catch (_) { /* Le thème reste utilisable sans stockage. */ }
  document.documentElement.dataset.theme = theme;
})();
