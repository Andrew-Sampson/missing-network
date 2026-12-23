# How the project could make decisions

**Governance proposal for review.** These roles describe responsibilities the project would need. No committee, elected office, endorsement or formal standards process is claimed.

## Who can act today?

| Responsibility | Current position |
| --- | --- |
| Repository publication | Andrew Sampson maintains the discussion text. The family story describes his role in starting Our Circle. Record that interest when weighing any proposal involving the platform. |
| Community review and independent technical review | Roles unfilled. No substantive rule has been adopted. [Draft 0](protocol/README.md) is one author’s unreviewed proposal. |
| Local oversight, paid advisors and private incident response | To be established and tested locally before involving participants. Public issues are for fiction only. |
| Open decisions | Whether repeated coordination helps, whether any technical rule is needed and what reuse terms should cover each kind of material. |

**While review roles are unfilled**, the author may publish clearly labeled, unreviewed proposals and correct factual or editorial mistakes. Log objections and alternative interpretations alongside them. Substantive rules stay proposed until the review described below is possible. No author-only decision counts as independent review, community approval or permission to start a trial.

## Who should decide what?

| Question | Proposed responsibility | Limit |
| --- | --- | --- |
| Who can join this gathering? | The organizer states the audience before inviting. Each participating group decides whether to take part. Individuals can propose or join open events directly. | One group cannot widen another’s private invitation. An invitation to meet confers no membership or ongoing contact rights. |
| Who can arrange introductions? | Each adult opts in separately. Agree on a trusted intermediary and an independent contact for concerns. | Either adult can stop messages without losing access to the activity. |
| What may leave a group? | The adult decides what to allow. The local group and community advisors can impose stricter limits. | A repository decision cannot authorize disclosure. |
| Can a gathering go ahead? | The host confirms the offer. Affected adults choose whether to participate. | An implementation cannot promise an unverified venue condition. |
| Can a pilot start or resume? | A named local lead and community advisors review safeguards, unresolved concerns and relevant oversight. | Any participant can stop their own involvement. An organizer or advisor can pause an unsafe exchange. |
| What belongs in the public project? | Maintainers record editorial decisions. People affected by a change and independent implementers review substantive proposals. | Merging documentation does not demonstrate that it works. |
| What would make a technical rule stable? | Independent implementers document compatible behavior and unresolved differences. Participant reviewers assess consequences. | No website, founder, vendor or sample implementation should have a special role in operating another network. |

The [pilot proposal](practice/pilot.md) describes how to involve and compensate advisors before recruitment. No implementation role is reserved for Our Circle. Before a trial, agree who pays for staff time, which uses of contact information are prohibited and who takes over if an organizer is implicated in a complaint. Rehearse that escalation with fictional details.

## How to challenge a proposal

Use fiction only. Open a [public issue](https://github.com/Andrew-Sampson/missing-network/issues) with a fictional case, the decision at stake, at least one alternative and an observable way to tell them apart. Cite sources for research claims. Describe who might be excluded and what information would become visible. A concrete counterexample is welcome even without a technical fix.

For example, two organizers believe they have filled the final seat because the same adult replied to both groups. Could the host ask people to choose a reply channel? What happens if the host cannot safely establish capacity? Compare that with collecting a common identifier. Explain the privacy cost of each choice.

Do not put participant information, raw interviews, private disputes, incident records or exploitable vulnerability details in public issues. For a local incident, use the agreed private contact. Before a live trial, establish and test that route and make it available to participants. Without one, do not start.

**Reporting limits.** This draft does not establish a monitored private project inbox. Do not submit real incidents here. For an accidental public disclosure, do not repeat the content in a reply. Use available platform reporting controls. Maintainers who become aware should limit visibility promptly where possible, contact the appropriate local lead privately if known and explain that copies may remain. Before requesting any sensitive reports, name a responsible reviewer and alternate, provide accessible private contact routes, test them and describe the expected response.

## Proposed review process

1. **Describe the problem.** Record the current behavior, affected people, possible alternatives and what would justify leaving things alone. Disclose relevant vendor, funding or organizational interests.
2. **Seek different perspectives.** For a substantive change, ask an affected community reviewer and someone independent of the proposer to assess it. For open participation, include people who do not belong to a partner group. For technical changes, include a second implementer. Offer an accessible way to comment outside GitHub and obtain permission before summarizing feedback. Plan compensation before requesting sustained advisory work.
3. **Record the decision.** Explain the scope, supporting evidence, dissent, reviewer roles, date, alternatives rejected and conditions for reopening. Record unresolved privacy objections explicitly in general terms. Defer adoption of the affected rule if review is missing or risk remains unresolved.
4. **Allow reconsideration.** Link new evidence or a counterexample to the decision. Ask an uninvolved reviewer to assess contested decisions. Keep the earlier rationale and publish corrections. A documentation edit should not silently change compatibility expectations.
5. **Plan for succession.** Before a supported release, publish maintainer selection, removal, conflict resolution and release procedures. Test that another maintainer can reproduce the release from public instructions. Keep organizational control of a particular deployment separate from participation in the protocol.

**If review stalls.** If qualified reviewers are unavailable or disagree about a material rule, mark it unresolved. Record competing interpretations where safe, identify what could settle the dispute and invite fresh review. Do not label one behavior compatible by default. A maintainer can edit the canonical text. The project should have no power to appoint another community’s host, run its services or approve each local implementation.

## Label the evidence

| Label | What it means here |
| --- | --- |
| Proposal | A question, design principle or candidate rule with alternatives open. |
| Illustration | A fictional example or scripted demonstration. It can explain an idea without testing it. |
| Experimental implementation | Runnable software tied to a documented revision, with repeatable steps, limitations and synthetic inputs. |
| Observation | A specific result with method, setting, date, scope and known uncertainty. External studies retain their original context. |
| Validated finding | A bounded claim checked independently against stated criteria, with methods, limitations, contrary evidence and review recorded. If a claim needs replication and has none, retain the observation label. |

For [Draft 0](protocol/README.md), the messages and rules are a proposal, the model, the [example app](example/README.md) and their tests are an experimental implementation, and the [walkthrough](https://themissing.network/protocol/) is an illustration. None of them is an observation about real groups.

Apply labels to individual claims. A working demo does not validate a social outcome. An interoperability test can support a narrow technical claim about two versions while the usefulness of the underlying invitation remains unknown.

## Reuse and independence

This draft does not grant new rights to reproduce, translate, modify or distribute these materials. Before inviting reuse, document explicit terms for text, examples, test materials and any code. Distinguish branding and third-party assets. Public visibility alone does not supply the intended permissions. The goal is for an independent group to implement and maintain compatible behavior under its own name without project infrastructure. See the [independence cases](design/independence.md).
