(() => {
  const install = document.querySelector('[data-app-install]');
  const help = document.querySelector('#install-help');
  if (!install || !help) return;

  const standalone = matchMedia('(display-mode: standalone)');
  const currentSessionInstalled = () => standalone.matches || navigator.standalone === true;
  const leaveHelp = () => help.close();
  let nativePrompt = null;

  function updateVisibility() {
    install.hidden = currentSessionInstalled();
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    nativePrompt = event;
  });
  window.addEventListener('appinstalled', () => {
    nativePrompt = null;
    install.hidden = true;
  });
  standalone.addEventListener?.('change', updateVisibility);
  updateVisibility();

  const ua = navigator.userAgent;
  const onAppleMobile = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const platform = onAppleMobile ? 'ios' : /Android/.test(ua) ? 'android' : /Macintosh/.test(ua) ? 'mac' : 'desktop';
  for (const steps of help.querySelectorAll('[data-install-platform]')) {
    steps.hidden = steps.dataset.installPlatform !== platform;
  }

  install.addEventListener('click', async () => {
    if (nativePrompt) {
      const prompt = nativePrompt;
      nativePrompt = null;
      try {
        await prompt.prompt();
        return;
      } catch {
        // Continue with the browser's manual install steps.
      }
    }
    if (!help.open) help.showModal();
  });
  help.querySelector('[data-close-install]').addEventListener('click', leaveHelp);
  help.addEventListener('click', event => {
    if (event.target !== help) return;
    const rect = help.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside) leaveHelp();
  });
})();
