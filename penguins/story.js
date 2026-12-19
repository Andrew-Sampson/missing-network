const find = selector => document.querySelector(selector);
const thoughts = {
  Poppy: '“I’ve been wanting to go swimming all day. What if I jump and nobody follows?”',
  Kit: '“I’d swim all day with Poppy. I think she just came to look at the moon.”',
  Pip: '“One, two… Give me a nod if you’ll jump with me on three.”'
};
const heard = new Set();
const birds = [...document.querySelectorAll('[data-name]')];
const next = find('#next');
const reset = find('#reset');
const title = find('h1');
const line = find('#line');
const hint = find('#hint');
const visit = find('#visit');
const start = line.innerHTML;

for (const bird of birds) {
  bird.onclick = () => {
    const name = bird.dataset.name;
    heard.add(name);
    for (const other of birds) other.setAttribute('aria-pressed', String(other === bird));
    bird.classList.add('heard');
    title.textContent = name;
    line.textContent = thoughts[name];
    reset.hidden = false;
    next.hidden = heard.size < 3;
    hint.textContent = ['', 'Two more penguins to hear from.', 'One more penguin to hear from.', 'They all want to go. What if they knew?'][heard.size];
  };
}
next.onclick = () => {
  if (!document.body.classList.contains('swimming')) {
    document.body.classList.add('swimming');
    for (const bird of birds) bird.disabled = true;
    title.textContent = 'One, two, three!';
    line.textContent = 'Poppy waves. Kit nods. Pip calls out “Three!” They all jump together.';
    next.textContent = 'What about people?';
    hint.textContent = 'Nobody had to go first.';
  } else {
    title.textContent = 'A quiet invitation';
    line.textContent = 'Three caregivers would love to meet on Saturday. They belong to different groups. Could a library invite them all?';
    hint.textContent = 'See how it might work at The Missing Network.';
    visit.hidden = false;
    next.hidden = true;
    visit.focus();
  }
};
reset.onclick = () => {
  heard.clear();
  document.body.classList.remove('swimming');
  for (const bird of birds) {
    bird.disabled = false;
    bird.removeAttribute('aria-pressed');
    bird.classList.remove('heard');
  }
  title.textContent = 'Who jumps first?';
  line.innerHTML = start;
  hint.textContent = 'Hear all three to find a way in.';
  next.textContent = 'Give them a signal';
  visit.hidden = next.hidden = reset.hidden = true;
  title.focus();
};
