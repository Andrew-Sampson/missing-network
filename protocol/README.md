# What would a library and two groups need to tell each other?

**Draft 0 · Unreviewed proposal.** No one has adopted it, and no live integrations exist. It was written ahead of the evidence this project asks for. The [paper exercises](../practice/rehearsal.md) haven’t been tried with fresh readers, and nobody has shown that a shared rule is needed. It’s here to be argued with.

[**Step through it →**](https://themissing.network/protocol/) &nbsp; · &nbsp; [Which tools could take part?](platforms.md) &nbsp; · &nbsp; [Run an example](../example/README.md) &nbsp; · &nbsp; [Describe a problem](https://github.com/Andrew-Sampson/missing-network/issues)

A library has a quiet room on Saturday. Group A is a parent forum whose organizer copies and pastes. Group B has its own app. The library tells both groups about the room, and each group invites its own people.

Then the room falls through. The library needs to reach both groups. It doesn’t need to know who was coming.

## Groups take part. Platforms don’t.

Facebook never joins this. A parenting group that happens to use Facebook can, and its organizer might simply paste a message. The same goes for an app, a mailing list or a volunteer with a phone. If taking part required an integration, the four groups in the [first example](../README.md) would be shut out. Facebook [removed its Groups API](https://developers.facebook.com/docs/graph-api/changelog/version19.0) in April 2024.

There are two roles, and one party can hold both. A **host** can confirm a gathering. A **relay** can tell its own people about one. A parent who offers to run a playground morning is a host.

| Layer | What’s in it | Who sees it |
| --- | --- | --- |
| Messages | The five below | The party that sends one and the party it’s addressed to |
| A party’s own records | People, permissions, replies, bookings, reminders | That party only |
| Its connector | How notices reach its members, through software or by hand | That party only |

Only the first layer is a protocol. The other two explain what has to stay out of it.

## Five messages

| Message | Who sends it | What it means |
| --- | --- | --- |
| `question` | Relay to host | Could this work? It books nothing. |
| `offer` | Host to relay | We’ve confirmed the time, place, cost, access, who can come and where to check for changes. |
| `close` | Host to relay | That offer is over. It gives no reason and suggests no alternative. |
| `decline` | Either | We can’t take this one on. No reason needed. Silence is fine too. |
| `receipt` | Relay to host | The organizer has your message. For an offer, it repeats what arrived so the host can spot a bad copy. It doesn’t say whether any member has seen it. |

The [schema](messages.schema.json) rejects unknown fields. There is no field for a name, a reply or a headcount. Free text can still say too much, so the person behind a question approves its exact words, who gets it, and that it’s sent once.

The words for organizers include the group’s limit and the names of the groups invited. Members get a shorter version without either, and with a request to reply privately.

Where a [schema.org Event](https://schema.org/Event) property fits, the draft borrows its name (`name`, `description`, `startDate`, `endDate`, `location`). It adds `cost`, `access`, `welcome`, `checkAt`, `openTo`, `places` and `replyBy`.

## Six rules

1. **An offer never changes.** If the room, time, cost or audience changes, the host closes it and makes another. An old yes has nothing to attach to, so nobody is moved into a plan they didn’t choose.
2. **Closed stays closed.** A late or repeated message can’t reopen a plan, whatever order messages arrive in.
3. **Each relay gets its own limit.** The host decides how many places each group may promise. Two groups can’t promise the same last seat, and neither reports a count. A place that comes back isn’t handed out again. Leaving out the limit makes it a drop-in, where nobody is promised a place.
4. **If two copies disagree, stop.** Pause invitations and check with the host through a contact you already had. The receipt shows the host what you were sent. If it’s wrong, the host sends the right one again, and the two copies pause the plan. Someone who already said yes may be relying on the wrong copy. As advice for now, show that it’s being checked wherever they agreed to look, and tell them if they’ve agreed to hear about problems like this. No message tells the host whether you did.
5. **No receipt means unknown.** Sent never means delivered. The host should try another route. When a new plan would overlap an earlier one, the host closes the earlier one first and waits until every group has confirmed. Otherwise someone could arrive expecting a private gathering and find a public one. Both can go ahead only if the host has checked that nobody following one could end up at the other, or mistake it for the plan they said yes to. Two plans in the same place never can, and a different name for the place isn’t enough. The host keeps trying to reach any group that hasn’t confirmed.
6. **Every message works as plain words.** It should make sense read over the phone or pasted into a post, with a short reference to match it by.

## The connector

A connector is the one part that knows which tool a group uses. It does two things, and tells the host about neither.

| It can | It answers |
| --- | --- |
| `deliver` a notice to a member | `handed off`, which never means read |
| `stop` a notice that hasn’t gone out | `stopped` |

The model includes one connector for software and one for a person. In these cases, swapping them doesn’t change the messages, the offers or the places, as long as the person passes invitations on before anyone answers. It can change when members hear, and whether they’ve heard by the end. A real tool would also have to report failed deliveries and notices that left too soon to stop. The model leaves those out.

## What it can still give away

- **A question can point to someone.** If one family uses a particular service, asking about it may identify them. That’s why each question needs that person’s permission. See [privacy](../design/privacy.md).
- **Timing and silence say something.** A quick decline or a slow receipt may hint at what happened inside a group.
- **Naming groups can expose them.** An offer to several groups lists them, so each has to agree to be named.
- **A receipt repeats what it was sent.** If someone added a private note to a copy, reading it back passes that note to the host. Check a forwarded copy before answering it.
- **A bad copy can stall a good plan.** Rule 4 lets one mistyped message pause an offer until the host sorts it out.
- **Fixed limits leave gaps.** A family of four can’t use two groups’ spare pairs of places. Some seats may stay empty.
- **One silent group can hold a room up.** Rule 5 blocks a replacement that people could mix up with the old plan until each group answers. A phone call counts, but the draft doesn’t say what to do if nobody picks up.
- **A host can misjudge an overlap.** Rule 5 takes the host’s word that nobody could mix two plans up. Blocking every overlap would be simpler, and would push hosts to reach the silent group. It would also close a second building because of a problem in the first.
- **An organizer can still talk.** No format prevents a person from sharing what they know.

## What already exists

| Existing work | What it settles | What’s left |
| --- | --- | --- |
| [iCalendar scheduling, RFC 5546](https://www.rfc-editor.org/rfc/rfc5546.html) | Requests, replies, revisions and cancellations between calendars. Revisions carry a sequence number. | Replies identify the attendee to the organizer. Here they stay with the group. |
| [OpenActive Open Booking](https://openactive.io/open-booking-api/) | Booking activities through another service. Replacing something in an order means cancelling it and creating a new one, much like rule 1. | It describes a customer’s booking. Here a host that isn’t also the person’s group never learns who the customer is. |
| [Events on ActivityPub, FEP-8a8e](https://fediverse.codeberg.page/fep/fep/8a8e/) | A draft for sharing public events between servers, including cancelled ones. | Invitations meant for particular groups |
| A phone call | Often everything | Find out before building anything. |

If a profile of one of these covers the same cases, use it and drop this.

## Left open on purpose

- How does a group know that a message really came from the library? The draft only assumes that a party can’t close somebody else’s offer.
- How do messages travel? Email, a web request and a phone call would all do.
- Should fixing a typo require everyone to answer again? Rule 1 says yes. That may be too strict.
- Can a host raise a group’s limit, or can a group hand places back?
- Should a group have to warn people who’ve already said yes when a plan is paused? Rule 4 only advises it. A warning can save a wasted trip. If one person forwarded a bad copy, it can also worry everyone for nothing.
- What if a group never confirms that a plan is off?
- Should an organizer wait to confirm a cancellation until their members have heard? Here the receipt goes out at once and says nothing about members. A replacement can open while someone still expects the old plan.
- Should plain words mention the time zone? They give the local time. If two copies differ only in their offset from UTC, software would notice and a person wouldn’t.
- When do offers and records expire? The fields exist. The model has no clock.
- How could two adults [say hello first](../design/privacy.md)? That sends one person’s words to another group, so it needs its own rules.

The [example app](../example/README.md) had to pick an answer to some of these. Its choices aren’t part of the draft.

Matching people, suggesting activities and using AI are outside this draft.

## What would make us drop it

- Organizers handle the paper cases with a phone and an ordinary calendar.
- The same disagreement never comes up twice between independent groups.
- An existing standard covers these cases without revealing who replied.
- Hosts can’t work without knowing who’s coming, or groups can’t work with fixed limits.

## Check the draft

| File | Contents |
| --- | --- |
| [`cases.json`](cases.json) | Thirteen fictional situations with their steps and expected results. Ten come from the [compatibility cases](../design/independence.md). They use plain data so that another team could run them without this code. |
| [`messages.schema.json`](messages.schema.json) | The format of the five messages. The model rejects anything that doesn’t fit it. |
| [`model.js`](model.js) | A small model that runs in memory. It has no network, storage or accounts. |
| `index.html`, `simulator.js`, `simulator.css` | The [walkthrough](https://themissing.network/protocol/). Run `node build.cjs site` and open `dist/site/protocol/index.html`. |

From the repository root, run `node tests/protocol.cjs` with Node 22 or later. It needs no packages. It runs every case, then

- changes people’s private answers and checks that no message and no other party’s records change
- delivers each party’s messages in every order, with repeats, and checks that it ends up believing the same thing about each offer
- swaps software for a person passing messages along
- looks for private names and notes in everything that crosses
- makes up 1,500 stories with lost, repeated and miscopied messages, and checks the rules after every step

**What passing shows.** These rules agree with each other in one model written by one author. The stories are only as imaginative as the script that writes them. An AI reviewer found gaps in two earlier versions. Most are now tests, and the rest are listed above as limits or open questions. That isn’t an independent review, an interoperability result, a privacy review or evidence that anybody needs this. Those would take [independent teams](../design/independence.md), and people who could use it.

## Taking part

A fictional case that breaks a rule is the most useful thing you could send. Leave out real names, messages and incidents.

No reuse terms have been chosen, so publishing this draft doesn’t grant permission to build on it. [Governance](../GOVERNANCE.md) explains what has to be settled first.
