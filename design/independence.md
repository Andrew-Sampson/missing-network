# What should independent organizers agree on?

**Proposed design principles and fictional cases.** No interface, network topology or conformance test has been adopted. An unreviewed [Draft 0](../protocol/README.md) turns the cases below into messages and rules that people can test and challenge.

Imagine a library using paper, a neighborhood group using a spreadsheet and an app maintained by a third party. All three can describe the same gathering. What happens if a confirmation reaches one of them after the room has been canceled?

## Design principles to test

| Principle | Consequence for an organizer or builder |
| --- | --- |
| Preserve local relationships | An adult can reply through a chosen group or directly to an open gathering. Participation should not require a project account, a shared identity directory or an app download. |
| Set the audience per gathering | A private invitation can stay in one group. A joint gathering can bring people from several groups together for one activity. An open one can include people with no group. |
| Make a concrete offer | The host verifies time, place, cost, capacity, access and a contact for changes. An expression of interest cannot book a room. |
| Keep choices separate | Sharing an idea, receiving an offer, attending, signaling intent to others, exchanging a hello and receiving future contact are separate choices. |
| Make changes visible | A materially different plan needs a fresh decision. Give the old plan a clear ending even when there is no replacement. |
| Prefer the least disclosure | Start with a general question about the venue. Share an individual detail only when necessary, permitted and safe in context. |
| Allow people to disagree or stop | An organizer can decline an unsafe exchange. A participant can withdraw without explaining. A host can cancel. |
| Design for replacement | A second organizer should be able to take over using the same public instructions. Another tool should be able to replace the first one without the original developer. |

## Can different routes lead to the same table?

Give a parent using an app, an organizer with a paper list and someone answering a public phone line the [park cases](../practice/rehearsal.md). Each writes what they can see, who can act next and which messages they would withhold. Compare the answers before discussing software.

| Fictional case | What to check |
| --- | --- |
| A private outing in A resembles a request in B. | A can coordinate internally. B learns nothing about A’s interest. No shared search is needed. |
| A, B, C and D agree to one picnic. | A guest from A and a guest from D receive the same time, meeting point and correction plan. They can spend the morning together. Invitations do not confer membership in a different group. |
| An individual proposes a walk through a public phone line. | They can initiate, answer and hear about a change without selecting a group. A public invitation exposes no list of replies. |
| Two adults each wait for the other to commit. | Both are still waiting. An organizer can ask whether either wants to take the first step. Neither receives a false assurance. |
| A guest agrees to relay a greeting and later changes their mind. | Stop any unsent note. Keep the reservation unless separately canceled. Neither side gains ongoing contact rights. |
| A joint offer becomes public after people accept. | Treat the wider audience as a new proposal. Carry over no private input, acceptance or permission to introduce people. |

These are candidate outcomes. No particular messaging service, central directory or automated matching process is assumed.

## Compare outcomes before choosing messages

In these exercises **Blue** means a quiet room on Saturday. **Green** means a noisier alternative. Each row starts a new case. Only the facts in that row are confirmed. The labels are local shorthand for the exercise. A host and a group can each describe their view on separate sheets. Compare what they would tell an adult and what remains visible to the other party.

| Sequence to try | Proposed observable outcome | A disagreement worth recording |
| --- | --- | --- |
| Blue is suggested. No host has confirmed it. | Neither party tells an adult the room is booked. | One tool interprets interest as permission to send. |
| Blue is confirmed. The same invitation arrives twice. | One adult can reply once through the chosen channel. Replaying the invitation creates no extra seat. | A retry increases the count. |
| The host confirms Blue and an adult accepts. The host replaces it with Green. | Blue closes. Green starts without a carried-over acceptance. Use permitted correction routes and distinguish confirmed receipt from unknown delivery. | One party still expects the original group to attend. |
| Blue closes. Green is offered. A delayed yes to Blue arrives. | Neither room gains a new acceptance. The group clarifies the current offer privately if contact is allowed. | Receipt order silently overrides the cancellation. |
| An adult cancels a confirmed place while a reminder is pending. | Stop that reminder and remove the active commitment. Share no reason. A repeated withdrawal changes nothing further. | A queued message still goes out. |
| An adult voluntarily tells one organizer they received two invitations. | Ask them to choose one reply channel and release any other booking directly. Do not infer a match. If capacity is uncertain, pause. | A tool joins rosters or assumes two seats. |
| Two unrelated adults request the last seat. | Only the party authorized to allocate that seat may confirm it once. If no one can establish who has it, neither promises it. | Each group sees one local vacancy and both confirm. |
| An adult wants corrections only. Blue is canceled and Green is available. | Deliver the cancellation through the agreed route. Withhold the new invitation. | An update silently opts the adult into future offers. |
| The host closes Blue while one group is unreachable. | Close Blue. Seek an agreed backup route, record unknown delivery and pause affected invitations. | A sent message is counted as receipt. |
| The two parties cannot confirm which offer is current. | Pause sending, verify with the host through a known channel and document the unresolved difference. | A tool treats silence as confirmation. |

**Where the exercise ends.** No party is expected to discover undisclosed membership in another group. Replaying one message, a person choosing to reply twice and two different people competing for one seat are separate cases. Test what a participant and each organizer can observe without a shared identity. See [privacy choices](privacy.md) for withdrawal and message delivery limits.

## Decisions that remain open

- How do groups recognize a host and verify an update without depending on a single directory? Compare a prior local relationship with a separately confirmed contact.
- How should parties refer to the same offer and revision across a phone call, a printout and software? Can an old reply be recognized without a stable identifier for a person?
- When does a correction require a new invitation? Compare a spelling correction with changed access, time, cost or room conditions. Ask participants which differences matter.
- How should a group recover from missed updates or disagreeing clocks? What can safely expire without confirmation?
- Can existing service directories and calendar tools cover the task? [Research notes](../research/evidence.md) suggest comparisons before inventing new formats.

## What would justify a common rule?

A second town might run the guide perfectly without ever exchanging messages with the first. That shows the instructions can travel. Test three distinct claims.

- **Operational independence.** Can a fresh organizer handle a closure and a late reply with an unfamiliar host, without coaching? Identify where a personal introduction still matters.
- **Institutional independence.** Once [reuse terms](../GOVERNANCE.md) are settled, can a community use its own name, replace a venue, refuse a feature, budget the work and resolve a complaint without Andrew or Our Circle?
- **Technical independence.** Can unrelated teams agree on what happens to a changed offer without shared project services? First identify two parties in one real workflow who need that agreement.

Ask each maintainer which repeated disagreement they would spend time or money to resolve. Try a better instruction and existing tools first. If a call reliably settles the matter at a cost the parties accept, publish the procedure and stop there. Investigate a new rule only when a consequential gap persists across settings and independent maintainers want to address it.

## If independent software is warranted

**Draft 0 skipped ahead.** Step 1 hasn’t happened, and no repeated problem has been shown. The [draft](../protocol/README.md) is a guess at step 2, written early so there’s something concrete to criticize. It doesn’t count as evidence that a rule is needed. Run the paper cases with readers who haven’t seen it.

1. Give two groups the paper cases separately. Compare decisions and revise ambiguous instructions. Preserve unresolved differences.
2. If a repeated exchange problem remains, document the smallest proposed agreement with alternatives, privacy risks and counterexamples. Specify what a receiving party can observe. Decide on representation, delivery and identity only when the problem calls for them.
3. After terms for reuse are explicit, invite separate teams to prototype from the same public draft. Publish any reference implementations only when runnable, with versions, setup steps, synthetic inputs, expected outcomes and known gaps. Label them experimental.
4. Swap the two implementations in both directions. Run normal, repeated, stale, canceled and withdrawn cases from fresh installations. Record versions, inputs, outcomes, failures and dependencies. A shared helper that implements the disputed behavior would weaken the independence test.
5. Ask an unaffiliated organization to repeat the exercise under its own name with project domains inaccessible and no private credentials, private packages or author assistance. Ask another maintainer to repeat the run three months later. Report which cases passed and which needed explanation. An interoperability result applies only to the versions and cases tested. It says nothing by itself about participant benefit.

Keep future normative rules distinguishable from illustrative code. Publish prerequisites, change history and transition guidance with any future supported version. No one implementation gets to decide what an ambiguous rule means.
