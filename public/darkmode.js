const toggleDark = document.getElementById('toggle-dark');

toggleDark.addEventListener('change', () => {
  document.body.classList.toggle('dark-mode');
  localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
});

// Load dark mode preference on reload
if (localStorage.getItem('darkMode') === 'true') {
  document.body.classList.add('dark-mode');
  toggleDark.checked = true;
}
