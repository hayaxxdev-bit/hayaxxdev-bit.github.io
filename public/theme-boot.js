// Tentukan tema sebelum halaman dirender agar tidak terjadi kedipan.
(function () {
  let root = document.documentElement;
  let theme

  function getSystemTheme() {
    try {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'dark';
    }
  }

  try {
    let savedTheme = localStorage.getItem('theme');
    theme = savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : getSystemTheme();
  } catch {
    theme = getSystemTheme();
  }

  root.dataset.theme = theme;
  root.style.colorScheme = theme;

  let themeColor = document.getElementById('theme-color');

  if (themeColor) {
    themeColor.content = theme === 'light' ? '#f0f8ff' : '#030208';
  }
})();