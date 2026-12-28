# What would this look like if it ran?

**An example app for [Draft 0](../protocol/README.md) · Unreviewed.** It works, and nobody uses it. It hasn’t had an independent security or privacy review, so try it with pretend people and plans.

A library has a room on Saturday. One group is on Facebook. Another has its own app. A neighbor belongs to neither. This shows how all of them could hear about the same plan, reply and find out that it’s off, without anyone running a network in the middle.

## Try it

You need [Node.js](https://nodejs.org) 22.13 or later, and nothing else. From this folder:

```sh
node demo.js
```

Open the address it prints and follow the six steps. It starts a separate server for each party on your computer, sends messages only between them, and forgets everything when you stop it.

## Who connects to what?

Each group, venue or neighbor has a **desk**. A desk keeps its own people and sends other desks only the five messages in the draft. Desks can share a server or run on different ones.

| Someone who is | Hears about it | Replies | Finds out it’s off |
| --- | --- | --- | --- |
| **In a Facebook group** | The organizer pastes an invitation with a link. | On a page that belongs to their group’s desk. No account. | On that page, or from the organizer if they asked to be told |
| **In a group with its own app** | The desk sends the plan to the app. | In the app. The desk never sees it. | From the app |
| **In neither** | On the host’s public page, or from a link a friend sends. | On a page that belongs to the host’s desk. No account. | On that page, or from the host |
| **An organizer with only a phone** | The host’s desk gives the host words to read out. | They keep their own list. | The host calls and records that they know. |

Facebook offers [no way for an app to post in a group](../protocol/platforms.md), so a person pastes. That’s the design, not a gap to fill later. The same link works in WhatsApp, an email or a text.

## What does the host learn?

That each group’s desk has the plan, and later that it knows the plan is off. No message says who was invited, who said yes or how many places are taken. The demo has a page showing every message that crossed. The tests change people’s private answers and check that the host receives the same messages.

There’s one way around that. Anyone with a group’s link, including the host, could keep replying until there’s no room and work out how many places were left. The page never says how many.

People who reply to the host directly are different. The host is their organizer, so the host sees those replies.

## Connect your own app

If your app already has group meetups, it needs one web address that takes an update about one plan. The desk sends the plan’s latest state, so there’s nothing to piece together.

| `state` | What your app does |
| --- | --- |
| `on` | Show the meetup to the group. Stop at `places`, counting people rather than families. `null` means there’s no limit. |
| `paused` | Stop taking replies. Two copies of the plan disagree, so show everyone who said yes that nobody should travel yet, and tell them if they’ve agreed to hear about problems like this. It won’t come back on. The host closes it and offers another. |
| `off` | Tell everyone who said yes, even during quiet hours. Clear their replies. It never comes back on. |

Each update has a `plan`, which stays the same, and a `number`, which goes up. Ignore a number you’ve already passed. Every update also has the whole plan, in `facts`, `places`, `openTo`, `replyBy`, `host` and `reference`, because an earlier one may not have arrived. `off` can be the first thing you hear.

**Save the update, then answer** with any 2xx status. The desk stops sending it at that point and tells the organizer that your app knows. Until then it keeps trying, and warns the organizer that your app may still show the plan as on.

If someone cancels, don’t offer their place to anyone else, or people could tell that somebody left. Stop taking replies at `replyBy`, or when the plan starts.

Updates are signed with the desk’s key, so check that before believing one. [`group-app.js`](group-app.js) shows the rest. It’s a stand-in for a group’s own app, and no real app is connected. It also keeps everything in memory, so it forgets when it restarts. A real app can’t.

## Run it for other people

```sh
ORIGIN=https://desks.example node server.js
```

| Setting | What it does | If you leave it out |
| --- | --- | --- |
| `ORIGIN` | The public address, used in every link | `http://localhost:4100` |
| `PORT`, `HOST` | Where it listens | `4100`, this computer only |
| `DATA` | The database file | `desks.db` in the current folder |
| `TITLE` | The name on the front page | Missing Network example |
| `SIGNUPS` | `off` stops new desks | `on` |
| `TRUST_PROXY` | `yes` if your own proxy sets `X-Forwarded-For` | Uses the connecting address |
| `ALLOW_LOCAL` | `yes` lets desks reach private addresses. For testing only. | Public HTTPS addresses only |

Put it behind something that handles HTTPS, and keep the private links out of its access log. They’re in the page addresses under `/d/…/enter/`, `/i/` and `/p/`. Leave the `Cookie` header out too.

**Can lots of people use it?** Desks don’t depend on each other, so they can be spread over many servers run by different people. In one test on a laptop with 2,000 desks, a single server saved about 5,000 replies a second, not counting the web traffic itself. A desk is stored as one record, so a single plan slows down after about a thousand replies. A bigger event would need to store each reply separately.

**Want a different database or host?** [`app.js`](app.js) turns a web request into a web response. It needs a [store](store.js) with four functions and a way to post. Swap either one.

## Choices the draft leaves open

These are this example’s answers. Another app could make different ones and would need to agree on them to exchange messages.

- **How do you know who sent it?** Each desk has a key, and its ID contains a fingerprint of that key. It signs its own address, so nobody can pass around a real desk’s name with a different server. Organizers swap addresses in a way they already trust. A desk ignores anyone its organizer hasn’t added.
- **How do messages travel?** As signed JSON over HTTPS. A desk keeps trying until the plan is deleted. Until a receipt comes back, the host sees “not confirmed.”
- **What if two copies disagree?** The draft pauses invitations and advises warning people who already said yes. This app asks the organizer to do that for everyone who chose to be told if the plan is off or in doubt. Everyone else sees it on their page. They hear again when the plan closes.
- **What if a desk is full?** It keeps up to 300 plans and questions from any one sender. After that it answers 503, so the sender keeps trying and its organizer sees “not confirmed.” It does the same with a plan more than a year ahead.
- **When is it deleted?** Plans, replies and contact details go two weeks after the plan ends. A “no” is never saved. Plans can’t be more than a year ahead.

## What it doesn’t do

- **Hide anything from whoever runs the server.** They can read every desk on it. A group that needs more should run its own.
- **Recover a lost link.** There are no passwords. Whoever has the private link is the organizer.
- **Send texts or email.** If someone asks to be told, the organizer gets a reminder and the words to use.
- **Know who’s replying.** Anyone with a link can take places, and a removed reply doesn’t free them. Pressing the button twice counts once, but opening the link again is a new reply. The server slows down repeated requests, but that won’t stop a determined person.
- **Know that a page is out of date.** If a group’s server hasn’t heard that a plan is off, its pages still say it’s on. That’s why every plan also has the host’s own page and, if they give one, a phone number.
- **Introduce two people, match them or suggest anything.**

## Files

| File | Contents |
| --- | --- |
| [`demo.js`](demo.js) | The pretend Saturday |
| [`server.js`](server.js) | Runs desks on Node with SQLite |
| [`app.js`](app.js) | Pages, permissions, delivery and deletion |
| [`desk.js`](desk.js) | One desk’s records. The rules come from [`../protocol/model.js`](../protocol/model.js), unchanged. |
| [`pages.js`](pages.js), [`style.css`](style.css), [`copy.js`](copy.js) | What people see. It works without JavaScript. |
| [`sign.js`](sign.js), [`store.js`](store.js) | Signatures and storage |
| [`group-app.js`](group-app.js) | The stand-in for a group’s own app |

Run `node ../tests/example.cjs` to check it. That covers a full Saturday between separate servers, a server that goes down for days, a save that fails partway, twelve people racing for five places, and forged messages. An AI reviewer found many of the faults it now checks for. That isn’t an independent review.

**What passing shows.** One author’s app follows one author’s draft. A second app by someone else, written from the draft alone, would show much more. See [independent operation](../design/independence.md).

No reuse terms have been chosen yet, so publishing this doesn’t give permission to build on it. [Governance](../GOVERNANCE.md) explains what has to be settled first.
