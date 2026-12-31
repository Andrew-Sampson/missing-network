// The whole story: what people say, what you can say back and what happens next.
// stage.js puts it on the page. Nothing here is generated, saved or sent.
(() => {
  const words = 'Would anybody want to get together this Saturday? Nothing fancy.';
  const helper = { name: 'The Missing Network', about: 'AI assistant', faces: ['light'] };
  const friends = { name: 'Saturday people', about: 'Priya, Sam and you', faces: ['priya', 'sam'] };
  const lights = {
    priya: { name: 'Priya', where: 'On Our Circle, an app for families', text: 'She’s made good friends there, and she has room for one more.', quote: 'I’d go if I knew one other person was going.' },
    sam: { name: 'Sam', where: 'Not in any group', text: 'Sam moved here in October and found the flyer at the laundromat.', quote: 'If it’s not just us, sure.' },
    joan: { name: 'Joan', where: 'At Riverbend Library', text: 'She’s had an empty room and a box of paint every Saturday since spring.', quote: 'I’d open it up if I thought anyone would come.' }
  };

  async function tell(ui) {
    ui.look('home', 'night');
    await ui.say({ title: 'What if no one had to go first?', text: 'Spend a few days as a parent who could use some company. It takes about three minutes.', note: 'The story is made up, and the AI’s replies were written ahead of time. Your answers aren’t saved or sent, though we do count visits.' }, { go: 'Start on Tuesday night' });

    // Tuesday. The post you never send.
    const tapped = await ui.write({ name: 'Riverbend Parents', about: 'Facebook group', faces: ['group'] }, 'Tuesday, 9:47 p.m.', words, { erase: 'Delete', post: 'Post' });
    await ui.erase(tapped === 'post' ? 'Your thumb stops. What if nobody answers?' : 'Everyone’s probably busy anyway.');
    await ui.say({ when: 'Tuesday, 9:49 p.m.', title: 'That’s the fourth time you’ve written it.', text: 'There’s a flyer from the library on the fridge. “Free on Saturday mornings? Text us.”' }, { go: 'Text the number' });

    await ui.open(helper, 'Tuesday, 9:52 p.m.');
    await ui.them('light', 'Hi! I’m an AI that helps people around Riverbend find each other.', 'What would make Saturday morning a good one?');
    const wish = await ui.pick({
      talk: 'Talking to another parent who gets it.',
      out: 'Getting out of the house. Somewhere nobody stares.',
      unsure: 'Honestly? I don’t know.'
    });
    await ui.them('light', {
      talk: 'I hear that a lot. When did a morning out last go well?',
      out: 'I can work with that. When did a morning out last go well?',
      unsure: 'That’s fine. You don’t need a plan to text me. When did a morning out last go well?'
    }[wish]);
    const past = await ui.pick({
      loud: 'The splash pad in July. Theo got loud and nobody cared.',
      leave: 'A friend’s backyard. We left after twenty minutes and it was fine.',
      slow: 'It’s been a while. New places are hard for Theo.'
    });
    // The part nobody types into a form.
    await ui.them('light', ...{
      loud: ['So maybe it wasn’t the water.', 'Maybe it was being somewhere he could be loud.'],
      leave: ['So maybe it wasn’t the backyard.', 'Maybe it was knowing you could leave.'],
      slow: ['Then maybe it isn’t about where.', 'Maybe it’s having a corner to sit in until he’s ready.']
    }[past]);
    await ui.pick({ yes: 'Huh. Yeah.', never: 'I never thought of it that way.' });
    await ui.them('light', 'What usually stops you?');
    const stop = await ui.pick({
      alone: 'Walking in alone.',
      plan: 'Somebody has to plan it, and I’m tired.',
      ask: 'I hate asking. Everyone’s so busy.'
    });
    await ui.them('light', {
      alone: 'Then I’ll look for people first and a place second.',
      plan: 'Then you won’t plan a thing. That part’s mine.',
      ask: 'Then I’ll do the asking. You can just say yes or no.'
    }[stop], 'Here’s everything I’d pass along. Tap anything you’d rather keep to yourself.');
    const passed = await ui.share([
      'A parent and one child',
      'Free Saturday morning',
      { loud: 'Noise has to be okay', leave: 'Easy to leave early', slow: 'A quiet corner to start in' }[past],
      { alone: 'Would rather not come alone', plan: 'Can’t be the one to plan it', ask: 'Would rather be asked' }[stop]
    ], ['Your name and number', 'Theo’s name', { loud: 'What happened in July', leave: 'The friend with the backyard', slow: 'That new places are hard for him' }[past]]);
    await ui.them('light', passed.length ? 'Thanks. I’ll ask around, and I won’t say who’s asking.' : 'Okay. I’ll keep all of it, and only tell you what I hear about.', 'That’s all I need. Get some sleep.');
    await ui.pick({ night: 'Good night.' });

    await ui.say({ when: 'Wednesday', title: 'You forget all about it.' }, { go: 'Thursday' });

    // Thursday. Something nobody asked for by name.
    await ui.open(helper, 'Thursday, 9:12 p.m.');
    await ui.them('light', 'I found something you didn’t ask for.');
    await ui.plan({ title: 'Paint and coffee', place: 'Riverbend Library', time: 'Saturday, 10 to noon', facts: 'Free. Kids welcome. Come late, leave early.' });
    await ui.them('light', {
      loud: 'The librarian says the room has its own door, and noise is fine.',
      leave: 'The librarian says to drop in any time before noon, so twenty minutes counts.',
      slow: 'The librarian says it’s one small room, with a quiet corner you can have as long as you like.'
    }[past], 'And it’s easier to talk to someone new when you’re both holding a paintbrush.', 'Would you go?');
    let answer = await ui.pick({ who: 'Is anyone else going?', maybe: 'Maybe. If somebody else does.', no: 'Not this time.' });
    if (answer === 'no') {
      await ui.them('light', 'No problem. Nobody will hear that I asked.');
      answer = await ui.pick({ who: 'Wait. Is anyone else going?', night: 'Good night.' });
      if (answer === 'night') {
        answer = await ui.say({ when: 'Thursday, 9:14 p.m.', title: 'That’s a fine answer.', text: 'Nobody was let down, because nobody had been told.' }, { who: 'Go back and say maybe', end: 'Skip to the end' });
        if (answer === 'end') return finish(ui);
        await ui.open(helper, 'Thursday, 9:12 p.m.');
        await ui.me('Maybe. If somebody else does.');
        answer = 'maybe';
      }
    }
    await ui.them('light', answer === 'who' ? 'Everybody asks me that.' : 'Everybody tells me that.', 'So I’m asking a few people at the same time. If enough of you would go, I’ll tell you all at once, without names. If not, nobody finds out who I asked.');
    await ui.pick({ yes: 'Okay. I’ll go if someone else does.' });
    await ui.them('light', 'Give me a minute.');

    // What you can't see from your window.
    await ui.lights({ when: 'Thursday, 9:15 p.m.', title: 'Here’s what you can’t see from your window.', text: 'Three other lights are on. Only you, the reader, get to see who’s there. Tap one.' }, lights);
    await ui.say({ when: 'Thursday, 9:15 p.m.', title: 'Everyone would go if someone else would.', text: 'And not one of them knows it.' }, { tell: 'Tell them all at once' });
    await ui.connect();
    await ui.say({ when: 'Thursday, 9:16 p.m.', title: 'You’re all going. Nobody went first.', text: 'One of you is in a Facebook group, one’s on Our Circle and one’s in neither. Nobody had to switch apps or hand over a member list.' }, { go: 'Back to your phone' });

    ui.look('home', 'night');
    await ui.open(helper, 'Thursday, 9:16 p.m.');
    await ui.them('light', 'It’s on! You, two other parents and a librarian with a lot of paint.', 'Want to say hello before Saturday? It’s first names only, and nobody sees your number.');
    const hello = await ui.pick({ yes: 'Okay, sure.', no: 'I’ll just show up.' }) === 'yes';
    if (hello) {
      await ui.them('light', 'The other two said yes to this, too. I’ll get out of the way.');
      await ui.open(friends, 'Thursday, 9:18 p.m.');
      await ui.them('sam', 'hi, I’m Sam. I never know what to say in these');
      await ui.them('priya', 'Same! I’m Priya. Maya will be the one under the table.');
      const intro = await ui.pick({ table: 'Theo will want to join her.', scarf: 'I’m Dana. I’ll be the one in the red scarf.', almost: 'I’m Dana. I almost didn’t text back.' });
      if (intro === 'table') await ui.them('priya', 'Then we need a bigger table.');
      if (intro === 'scarf') await ui.them('sam', 'great, someone to look for. I’ll be the one who looks lost');
      if (intro === 'almost') {
        await ui.them('sam', 'me neither');
        await ui.them('priya', 'Me neither.');
      }
      await ui.pick({ see: 'See you Saturday.' });
    } else {
      await ui.them('light', 'That works, too. Look for the table by the window.');
      await ui.pick({ thanks: 'Thanks.' });
    }

    // The part where plans usually fall apart.
    ui.look('home', 'dawn');
    await ui.say({ when: 'Saturday, 9:51 a.m.', title: 'One shoe is on. The other one isn’t happening.' }, { go: 'Pick up your phone' });
    await ui.open(hello ? friends : helper, 'Saturday, 9:53 a.m.');
    await ui.pick({ rough: 'Rough morning here. We might not make it.', sorry: 'So sorry, we can’t come!' });
    if (hello) {
      await ui.them('sam', 'we’re in the library parking lot. we’ve been in the library parking lot for ten minutes. he won’t get out of the car');
      await ui.them('priya', 'Maya won’t take off her pajamas, so we’re coming in pajamas.', 'Come for ten minutes. Or come next time. Either one is fine.');
    } else {
      await ui.them('light', 'That’s okay. The door’s open until noon, so you can come late or skip it.', 'Nobody’s keeping track.');
    }
    const came = await ui.pick({ go: 'Okay. We’re coming in one shoe.', next: 'Next time, I think.' }) === 'go';
    if (hello) await ui.them(came ? 'sam' : 'priya', came ? 'one shoe club!! see you in there' : 'Next time. I’ll save you a brush.');
    else await ui.them('light', came ? 'One shoe is plenty.' : 'Then get some rest. I’ll tell you about the next one.');
    await ui.pause();

    await ui.gather(came);
    await ui.say(came ? {
      when: { loud: 'Saturday, 10:30 a.m.', leave: 'Saturday, 11:30 a.m.', slow: 'Saturday, 10:50 a.m.' }[past],
      title: `Theo is under the table with ${hello ? 'Maya' : 'another kid'}. There’s paint on everything.`,
      text: { loud: 'He’s being very loud. Nobody cares.', leave: 'You figured you’d last twenty minutes. That was an hour ago.', slow: 'He sat in the corner until he was ready. Now he wants to know who took the blue.' }[past]
    } : { when: 'Saturday, 10:30 a.m.', title: 'You stayed home, and that’s okay.', text: 'There’s a clean brush on the table for next time.' }, { go: 'Sunday night' });

    // Sunday. The same words.
    ui.look('home', 'evening');
    if (!hello && !came) {
      await ui.say({ when: 'Sunday, 8:14 p.m.', title: 'Theo’s asleep. You found the other shoe.' }, { go: 'Pick up your phone' });
      await ui.open(helper, 'Sunday, 8:15 p.m.');
      await ui.them('light', 'They’re painting again this Saturday. Should I count you in?');
      const again = await ui.pick({ yes: 'Yes. Count us in.', later: 'Not yet.' });
      await ui.them('light', again === 'yes' ? 'Done. Bring both shoes or one.' : 'No rush. I’ll be here.');
      await ui.pause();
      return finish(ui);
    }
    await ui.say({
      when: 'Sunday, 8:14 p.m.', title: came ? 'Theo’s asleep. There’s still paint on his elbow.' : 'Theo’s asleep. You found the other shoe.',
      text: hello ? '' : 'You traded numbers with Priya and Sam at the sink.'
    }, { go: 'Pick up your phone' });
    await ui.write(friends, 'Sunday, 8:15 p.m.', words, { send: 'Send' });
    await ui.send(words);
    await ui.typing(['Priya', 'Sam']);
    return finish(ui);
  }

  const finish = ui => ui.finish({
    title: 'How many other lights are on tonight?',
    text: 'Someone near you is probably awake and wishing for company. A few streets away, there may be an empty room and a box of paint. They just can’t see each other yet.',
    last: 'That’s the missing network.',
    note: 'You’ve been reading a story by Andrew Sampson. The replies were written ahead of time, no AI was running, and no real apps or groups were connected. In a real town, a librarian or someone at parks and rec could be the one texting back.'
  });

  globalThis.saturday = { tell, words, lights };
  if (typeof module === 'object') module.exports = globalThis.saturday;
})();
