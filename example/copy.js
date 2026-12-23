for (const button of document.querySelectorAll('[data-copy]')) {
  button.hidden = false;
  button.addEventListener('click', async () => {
    const box = document.getElementById(button.dataset.copy);
    box.select();
    try { await navigator.clipboard.writeText(box.value); button.textContent = 'Copied'; } catch { button.textContent = 'Selected. Now copy it.'; }
    setTimeout(() => { button.textContent = 'Copy'; }, 2500);
  });
}
const zone = document.querySelector('[data-zone]');
const here = Intl.DateTimeFormat().resolvedOptions().timeZone;
if (zone && [...zone.options].some(option => option.value === here)) zone.value = here;
