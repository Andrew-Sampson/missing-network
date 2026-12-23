// Menus, dialogs and the network map. No accounts, analytics, requests or persistence.
const $ = selector => document.querySelector(selector);
const nav = $('nav'), menu = $('.menu');
function toggleNav(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.onclick = () => toggleNav(!nav.classList.contains('open'));
nav.addEventListener('focusout', e => {
  if (!nav.contains(e.relatedTarget) && e.relatedTarget !== menu) toggleNav(false);
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleNav(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleNav(false);
    menu.focus();
  }
});
document.querySelectorAll('[data-open]').forEach(button => {
  button.onclick = () => {
    // The pilot link disappears when the mobile menu closes.
    if (nav.contains(button)) menu.focus();
    document.getElementById(button.dataset.open).showModal();
  };
});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.onclick = e => {
    if (e.target.closest('button, a')) dialog.close();
  };
  dialog.addEventListener('click', e => {
    if(e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
});
// The lighthouse and islands share one live description.
const networkMap = $('.network-map');
const mapButtons = networkMap.querySelectorAll('[data-part]');
const detail = $('#network-detail');
const promptText = detail.textContent;
const descriptions = {
  people: [
    "Everyone brings something to the network. An interest, an idea, a little free time or simply a desire to meet someone new. People decide what they're comfortable sharing and which invitations they'd like to accept."
  ],
  organizations: [
    'Nonprofits, schools, faith communities and local groups could discover opportunities to bring people together beyond their existing membership, while preserving the trust and privacy of the communities they serve.'
  ],
  places: [
    'A quiet room. An unused basketball court. A restaurant with an empty patio. A community garden looking for volunteers. Spaces and resources that might otherwise go unused could become the setting for new connections.'
  ],
  apps: [
    'Existing apps, social networks and digital communities could participate through a common, open protocol. Developers could build entirely new experiences, and people could continue using the platforms they already know and trust.'
  ],
  protocol: [
    'Imagine three people using three different apps, each interested in something they could enjoy together. Somewhere nearby, a space is available.',
    'The Missing Network could help these independent systems discover that possibility, coordinate the details and privately invite everyone involved.',
    'Each community keeps its own member list. Each person decides whether to participate.'
  ]
};
function selectPart(selected) {
  for (const button of mapButtons) button.setAttribute('aria-pressed', String(button === selected));
  if (!selected) {
    detail.textContent = promptText;
    return;
  }
  const paragraphs = descriptions[selected.dataset.part].map(text => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    return paragraph;
  });
  detail.replaceChildren(...paragraphs);
  // Keep the active control visible if possible, even with the longer explanation.
  const bounds = detail.getBoundingClientRect();
  const available = selected.getBoundingClientRect().bottom - 44;
  const scroll = Math.min(bounds.bottom + 16 - window.innerHeight, available);
  if (scroll > 0) window.scrollBy({top:scroll});
}
for (const button of mapButtons) {
  button.onclick = () => selectPart(button.getAttribute('aria-pressed') === 'true' ? null : button);
  button.onkeydown = event => {
    if (event.key === 'Escape') selectPart(null);
  };
}
if ('IntersectionObserver' in window) {
  const entrance = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      networkMap.classList.add('in-view');
      entrance.disconnect();
    }
  }, {threshold:0.12});
  entrance.observe(networkMap);
}
