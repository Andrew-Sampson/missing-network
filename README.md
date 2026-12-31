<img align="right" src="site/assets/mark.svg" alt="A penguin in a red scarf" width="84">

# The Missing Network

**What if the people you’d love to meet are making the same plans in a different group?**

Imagine four moms in the same town. Each belongs to a different local parenting group on Facebook. In four separate conversations, each says some version of “I’d love to take the kids to the park on Saturday if another parent wants to come.” A fifth mom would love to join them. She belongs to none of the groups.

They could all be at the same picnic table on Saturday. How would they ever find each other?

**The Missing Network** is an open research project exploring how to bridge the gaps between local groups. People could turn a shared interest into a gathering within one group, across several groups or without belonging to any group at all.

The idea behind the proposed **open coordination protocol** is simple. People could find each other for one Saturday without having to find, join and follow every group in town.

[**Live one Saturday →**](https://themissing.network/saturday/) &nbsp; · &nbsp; [**Play The Penguin Problem →**](https://thepenguinproblem.org/) &nbsp; · &nbsp; [Try the paper exercise](practice/rehearsal.md)

> **Project status · Research proposal.** Both websites are fictional illustrations. No live networks are connected. There is an [early draft of the messages](protocol/README.md) and an [example app](example/README.md) that runs on your own computer. Nobody else has reviewed or adopted either one. There is no interoperability result or validated pilot finding. [Evidence labels](GOVERNANCE.md) · [Reuse and credit](LICENSING.md)

## One Saturday, one gathering

One parent gives her organizer permission to ask other groups, “Would anyone like a playground morning on Saturday?” The other organizers can ask their own members. Nobody needs to read another group’s posts or see its member list.

A parent volunteers to bring chalk and meet people at ten. They agree to make this outing open. Each group shares the invitation in its own way. The fifth mom sees it on a local noticeboard and can reply directly.

```mermaid
flowchart TD
    A["Group A<br/>Parent forum"] --> I["Shared idea<br/>Saturday at the park"]
    B["Group B<br/>Neighborhood chat"] --> I
    C["Group C<br/>Support group"] --> I
    D["Group D<br/>Email list"] --> I
    I --> P["A parent confirms the plan<br/>and who can join"]
    P --> G["Private invitations<br/>through each group"]
    P --> O["For an open gathering<br/>Local notice and direct reply"]
    G --> M["One picnic table<br/>Everyone who chooses to come"]
    O --> M
    classDef group fill:#e8f5f5,stroke:#378082,color:#102f49
    classDef plan fill:#102f49,stroke:#102f49,color:#ffffff
    classDef meeting fill:#ffda80,stroke:#bf8316,color:#102f49
    class A,B,C,D,G,O group
    class I,P plan
    class M meeting
```

At the table, a mom from A might spend the morning talking with someone from D and the parent who saw the notice. Nobody has to switch groups, join a new one or explain where they heard about it. They can decide for themselves whether to meet again.

### Who can join this time?

| Invitation | How it could work |
| --- | --- |
| **Within Group A** | Members want a private conversation with others in their support group. They can find a time and see whether anyone else wants to come, entirely inside A. |
| **Across selected groups** | A, B, C and D agree to a joint picnic. Anyone invited through those groups can meet at the same table. Each group handles its own invitations and replies. |
| **Open to individuals** | Anyone interested can propose or find a walk through a local noticeboard and reply directly to the organizer. No group membership is required. |

The choice belongs to each gathering. A group could hold a private conversation on Friday and help organize an open walk on Saturday. Friday’s interest, messages and replies stay private. Saturday starts with a fresh invitation.

### “Will I know anyone when I get there?”

> I’m bringing chalk to the picnic table by the playground at ten. Would you like to say hello to another parent before Saturday? You can also just turn up.

Two parents who plan to go ask for an introduction. With permission from both, an organizer could pass along a note and a reply without giving out phone numbers.

> “It’s my first time too. Want to meet at the gate and walk over together?”

That small exchange could change how it feels to arrive. Another parent might simply say, “Let me know if someone else decides to go.” If everyone is waiting, nobody has committed yet. If another parent confirms and agrees to share that, the organizer could pass the news along without naming them. Plans can still change. [Try those choices on paper](practice/rehearsal.md).

## Why penguins?

<img align="right" src="site/assets/the-crossing.svg" width="31%" alt="Three penguins look across the water toward one another.">

Three penguins want to swim. Each would jump if a friend went first. [Give them a signal](https://thepenguinproblem.org/) and see what changes.

When my son turned four, he wished for a friend. We didn’t know anyone to invite. My wife and I started Our Circle to help families like ours find each other. Through connections we made there, 26 kids came to his fifth birthday.

That experience is why I’m interested in the distance between wanting company and knowing someone well enough to ask them along.

My goal is for another town to try this under its own name, with its own tools, without relying on Our Circle, these websites or my involvement.

[Andrew Sampson](https://www.linkedin.com/in/andrew-r-sampson/)

## What would an open coordination protocol add?

A phone call might bring four groups together. Now imagine that one uses an app, one keeps a paper calendar and two use email. Could they agree on who may receive an invitation, whether another person has committed and what to do when the plan changes, without pooling their member lists?

Those are questions for a **proposed open coordination protocol**. The first step is to try the work by hand, learn where it breaks down and check whether existing tools already solve the problem.

To give people something specific to disagree with, there’s a [draft of five messages and six rules](protocol/README.md). It was written before that evidence exists. [Step through thirteen fictional situations](https://themissing.network/protocol/) to see what each group would learn, or read [how Facebook groups, apps, libraries and phones could take part](protocol/platforms.md).

An [example app](example/README.md) shows how it could run. A library, a group on Facebook, a group with its own app and a neighbor who belongs to neither all hear about one plan, with nobody running a network in the middle.

[One Saturday](https://themissing.network/saturday/) shows what it could feel like. You’re a parent who keeps deleting the same post. You text an AI instead, and it suggests something you didn’t think to ask for. Then you get to see who else was awake that night, waiting for somebody to go first. In a real town, the one texting back could be a librarian or someone at parks and rec. The story is scripted. It shows the experience we’re hoping for, and proves nothing about whether it would work.

## What would make working together worthwhile?

| Fictional situation | What to try first | What would change the decision? |
| --- | --- | --- |
| A walking club has a guide. A senior center has a level courtyard and benches. | Ask who can introduce them and who can authorize a start in the courtyard. | If one call settles it, document how they found each other. |
| A library already offers a quiet, staffed hour. | Let both groups share the existing invitation privately. | If it works for families, keep the offer as it is. |
| A repair group has tools and a veterans’ group has a workshop. | See if they can staff a mending table together. | If nobody can supervise, record where the plan stopped. |
| A venue cancels while an old reply is on its way. | Ask the organizer and venue separately what they would tell the visitor. | If a clear guide and ordinary tools still leave visitors traveling to a closed room, investigate the disagreement. |

## Help investigate

The proposed first study focuses on parents and caregivers raising children with special needs. Adults would participate in the research. Children could come along without having profiles. Paid caregiver advisors would help set sharing rules and could pause the study. The plan includes publishing what failed and where ordinary practice worked just as well.

| Start with a question | Read |
| --- | --- |
| Could people meet across groups and say hello first? | [Park, blank calendar and library exercises](practice/rehearsal.md) |
| Who already does this, and what could work more simply? | [Prior work and competing explanations](research/evidence.md) |
| Could people take part, and who did the work? | [Proposed feasibility study](practice/pilot.md) |
| Could a neighbor infer who asked? | [Privacy and permission](design/privacy.md) |
| When would different tools need a common rule? | [Independent operation and compatibility cases](design/independence.md) |
| Can you find a situation the draft gets wrong? | [Draft 0 and its test cases](protocol/README.md) |
| Could you run it, or connect an app of your own? | [Example app](example/README.md) |
| Who can challenge a decision or pause a trial? | [Governance proposal](GOVERNANCE.md) |

[Open an issue](https://github.com/Andrew-Sampson/missing-network/issues) with a fictional example of a plan that fails, the ordinary workaround and the step it cannot solve. Leave out names, real messages, personal histories and incident reports.

## Run the illustrations locally

| Experience | Source | What you can try |
| --- | --- | --- |
| [The Missing Network](https://themissing.network/) | [`site/`](site/) | Read about the idea and explore how communities could work together. |
| [One Saturday](https://themissing.network/saturday/) | [`site/saturday/`](site/saturday/) | Text the AI, say no, stay home or show up in one shoe. |
| [The Penguin Problem](https://thepenguinproblem.org/) | [`penguins/`](penguins/) | Hear what each penguin is waiting for and give them a shared signal. |
| [Who would know what?](https://themissing.network/protocol/) | [`protocol/`](protocol/) | Sit in the librarian’s seat. See what happens when a message goes missing, and whether the library could tell who said yes. |

The [example app](example/README.md) isn’t on either website. To try it, run `node example/demo.js`.

Everything uses HTML, CSS, JavaScript and SVG. The walkthroughs use local rules, and the AI’s replies in One Saturday were written ahead of time. They have no accounts, registration service, live matching or AI calls. They save no preferences, book no rooms and send no invitations. On the live sites, Cloudflare counts visits and measures page speed. It isn’t told which answers people pick.

## Reuse and credit

The Missing Network is by Andrew Sampson ([ORCID](https://orcid.org/0009-0006-5455-4561)). You can use and change it under your own name, as long as you credit it. Code is under [Apache 2.0](LICENSE), and writing and illustrations are under [CC BY 4.0](LICENSE-CC-BY-4.0.txt). The project names and my family’s story aren’t included. [How to credit it](LICENSING.md)

To cite it, use [doi.org/10.5281/zenodo.25840289](https://doi.org/10.5281/zenodo.25840289). That link always leads to the latest release.

## Build

Run these commands from the repository root with Node.js. No packages or environment variables are required.

```sh
node build.cjs site
node build.cjs penguins
```

Each command replaces its own output folder. Open `dist/site/index.html`, `dist/site/protocol/index.html` or `dist/penguins/index.html` in a browser. Links between them open their public URLs.

| Domain | Cloudflare Pages build command | Output |
| --- | --- | --- |
| themissing.network | `node build.cjs site` | `dist/site` |
| thepenguinproblem.org | `node build.cjs penguins` | `dist/penguins` |

Both builds use artwork from `site/assets` and include their own social preview image and a `license.txt` with the credit and reuse terms. To make single HTML files of the home page and One Saturday, run `node site/standalone.cjs`. See [source notes](site/README.md) for the illustration generator.

## Tests

Run `node tests/check.cjs` to test the draft’s rules, every route through One Saturday and the example app, build both sites and check social metadata and PNG dimensions. Use Node 22.13 or later. For one part alone, run `node tests/protocol.cjs`, `node tests/story.cjs` or `node tests/example.cjs`. Open `tests/check.html` in a browser to test both sites, One Saturday, the draft’s walkthrough, link destinations, focus restoration and layout at widths from 320 to 1920 pixels.

For a manual keyboard check, use Tab, Enter, Space and Escape to navigate the main menu and dialogs, then play One Saturday to the end. Select all three penguins, give the signal, and continue to One Saturday. Repeat with reduced motion enabled.
