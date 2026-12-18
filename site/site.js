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
