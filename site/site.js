// This is a local walkthrough. No accounts, analytics, requests or persistence.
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
const form = $('#choices'), panel = $('#panel'), next = $('#next'), back = $('#back');
const intro = panel.innerHTML, caption = $('#caption');
let stage = 0;
form.onsubmit = e => e.preventDefault();
function render(step, title, copy, action, note, showArt=false) {
  stage = step;
  if(step===0) back.onclick = reset;
  panel.innerHTML = step ? '<h3>'+title+'</h3>'+copy : intro;
  document.querySelectorAll('.progress i').forEach((bar,i) => bar.classList.toggle('on',i<=step));
  form.hidden = step !== 0;
  back.hidden = step === 0 || step === 2;
  back.textContent = 'Start over';
  $('.characters').hidden = showArt;
  $('.painting').hidden = !showArt;
  caption.textContent = note;
  next.innerHTML = action+' <span aria-hidden="true">'+(step===2?'↻':'→')+'</span>';
  if (matchMedia('(max-width:800px)').matches) $('.experiment').scrollIntoView({block:'start'});
  next.focus({preventScroll:true});
}
function reset(){
  render(0,'','','Look for a plan','You’re the penguin in the red scarf.');
}
back.onclick = reset;
next.onclick = () => {
  const {kids,quiet,time} = form.elements;
  if (stage === 2 || stage === -1) return reset();
  if (stage === 0 && !time.checked) {
    render(-1,'Saturday won’t work.',
      '<p>Both groups have people free on Saturday, but that’s the only room the library has offered. Your group keeps your details private. Nobody asks you to change your plans.</p><p>Try the example again with Saturday selected.</p>',
      'Edit my choices','It’s always okay to pass.');
    back.hidden = true;
    return;
  }
  if (stage === 0) {
    const setting = quiet.checked ? 'the quiet side room, away from the busy lobby' : 'a small room next to the children’s section';
    const family = kids.checked ? 'Kids are welcome to paint with their caregivers.' : 'Come on your own or bring the kids.';
    render(1,'A Saturday art morning?',
      '<p>One caregiver in your group likes painting. Someone in another group wants to meet people over a shared activity. Neither has a plan yet.</p><p>The librarian can host at <strong>10 a.m. Saturday</strong> in '+setting+'. '+family+'</p><p>Would you like your group to send you a private invitation?</p>',
      'Yes, invite me','Two groups, one open room.');
    back.textContent = 'No thanks';
    back.onclick = () => {
      render(2,'You’ve passed this time.','<p>You don’t owe anyone a reason. The host gets no personal details. You can try again whenever you like.</p>','Try again','The choice stays with you.');
      back.onclick = reset;
    };
    return;
  }
  back.onclick = reset;
  render(2,'You’re invited!',
    '<p><strong>Saturday, 10 to 11 a.m.<br>Riverbend Library · '+(quiet.checked?'Quiet side room':'Children’s wing')+'</strong></p><p>Join us for coffee and watercolors. You can paint or just chat. All supplies are provided. Kids are welcome with their caregivers.</p><p>Your own group delivers the invitation. The library never receives a list of members.</p>',
    'Try again','Your invitation stays private.',true);
};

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
