(() => {
  const actions = document.getElementById('site-actions');
  if (!actions) return;

  try {
    const storedUser = JSON.parse(window.localStorage.getItem('user') || 'null');
    const name = typeof storedUser?.name === 'string' ? storedUser.name.trim() : '';
    if (!name) return;

    const greeting = document.createElement('span');
    greeting.className = 'greeting';
    greeting.textContent = `Olá, ${name}`;
    actions.replaceChildren(greeting);
  } catch {}
})();
