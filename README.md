<img align="right" src="site/assets/mark.svg" alt="A penguin in a red scarf" width="84">

# The Missing Network

**What if you could join a gathering nobody had thought to organize yet?**

A walking club has a volunteer guide but nowhere accessible to start. A senior center has a level courtyard, benches and nobody to lead a walk. Neither has an outing on the calendar. Who would spot the possibility and make the first call?

The Missing Network is an **open research project** exploring how independent communities can discover and create opportunities for people to come together while keeping control of their own information.

The first question is what people can do with a phone call and a shared guide. If their tools still disagree about decisions that matter to participants, could an existing standard or a new **open coordination protocol** help?

[**Try a Saturday at the library →**](https://themissing.network/#demo) &nbsp; · &nbsp; [**Play The Penguin Problem →**](https://thepenguinproblem.org/) &nbsp; · &nbsp; [Try the paper exercise](practice/rehearsal.md)

> **Project status · Research proposal.** Both websites are fictional illustrations. No live networks are connected. There is no agreed specification, experimental protocol implementation, interoperability result or validated pilot finding. [Evidence labels and reuse terms](GOVERNANCE.md)

## Why penguins?

<img align="right" src="site/assets/the-crossing.svg" width="31%" alt="Three penguins look across the water toward one another.">

Three penguins want to swim. Each would jump if a friend went first. [Give them a signal](https://thepenguinproblem.org/) and see what changes.

When my son turned four, he wished for a friend. We didn’t know anyone to invite. My wife and I started Our Circle to help families like ours find each other. Through connections we made there, 26 kids came to his fifth birthday.

A family can want company without wanting to organize an outing. Another parent might be willing to organize but wait until a second family commits. A third might only know on Saturday whether they can come. A welcome from a host helps with some of these problems. It cannot promise a friend will be there.

My goal is for another town to try this under its own name, with its own tools, without relying on Our Circle, these websites or my involvement.

[Andrew Sampson](https://www.linkedin.com/in/andrew-r-sampson/)

## How a gathering could take shape

In the [library illustration](https://themissing.network/#demo), three caregivers would like to meet. One needs to bring the kids. One would enjoy painting. One wants somewhere quiet.

Here the librarian goes first. Imagine they already know two organizers, have a staffed hour and can offer a room even if nobody comes. They describe what the library can provide before anyone has to ask for an accommodation.

```mermaid
flowchart TD
    H["Library shares available rooms and times"] --> A["Caregiver group<br/>Community app"]
    H --> B["Neighborhood group<br/>Phone tree"]
    A -->|"Painting with kids welcome?"| C["Librarian checks access, noise,<br/>staffing and capacity"]
    B -->|"Somewhere quiet?"| C
    C -->|"Feasible"| D["Host confirms one offer"]
    C -->|"Needs conflict"| E["Try separate times or decline"]
    D --> F["Group A invites privately<br/>Replies stay with A"]
    D --> G["Group B invites privately<br/>Replies stay with B"]
    classDef group fill:#e8f5f5,stroke:#378082,color:#102f49
    classDef host fill:#102f49,stroke:#102f49,color:#ffffff
    classDef choice fill:#ffda80,stroke:#bf8316,color:#102f49
    class A,B,F,G group
    class H,C host
    class D,E choice
```

Each group keeps its member list. An organizer asks only a question the person has approved and only when it is safe. Even the timing of a call can reveal who asked. The arrows could be ordinary conversations.

> **Saturday, 10 to 11 a.m. · Riverbend Library**
>
> A librarian will meet you at the welcome desk. Come paint or talk in the side room. You may hear other families painting. Supplies are free. Children stay with you. Would you like a place? Ask your group to confirm before traveling. It’s fine to pass.

A separate room might still be too noisy. If the room closes, the host cancels that plan and each group handles corrections through agreed channels. A different offer needs a fresh choice.

## What would make working together worthwhile?

| Fictional situation | What to try first | What would change the decision? |
| --- | --- | --- |
| The walking club and senior center have never met. | Ask who can introduce them and who can authorize a start in the courtyard. | If one call settles it, document how they found each other. |
| A library already offers a quiet, staffed hour. | Let both groups share the existing invitation privately. | If it works for families, keep the offer as it is. |
| A repair group has tools and a veterans’ group has a workshop. | See if they can staff a mending table together. | If nobody can supervise, record where the plan stopped. |
| A venue cancels while an old reply is on its way. | Ask the organizer and venue separately what they would tell the visitor. | If a clear guide and ordinary tools still leave visitors traveling to a closed room, investigate the disagreement. |

## Help investigate

The proposed first study focuses on parents and caregivers raising children with special needs. Adults would participate in the research. Children could come along without having profiles. Paid caregiver advisors would help set sharing rules and could pause the study. The plan includes publishing what failed and where ordinary practice worked just as well.

| Start with a question | Read |
| --- | --- |
| Can an organizer find a willing host before a deadline? | [Blank calendar and library rehearsal](practice/rehearsal.md) |
| Who already does this, and what could work more simply? | [Prior work and competing explanations](research/evidence.md) |
| Could people take part, and who did the work? | [Proposed feasibility study](practice/pilot.md) |
| Could a neighbor infer who asked? | [Privacy and permission](design/privacy.md) |
| When would different tools need a common rule? | [Independent operation and compatibility cases](design/independence.md) |
| Who can challenge a decision or pause a trial? | [Governance proposal](GOVERNANCE.md) |

[Open an issue](https://github.com/Andrew-Sampson/missing-network/issues) with a fictional example of a plan that fails, the ordinary workaround and the step it cannot solve. Leave out names, real messages, personal histories and incident reports.

## Run the two illustrations locally

| Experience | Source | What you can try |
| --- | --- | --- |
| [The Missing Network](https://themissing.network/) | [`site/`](site/) | Ask for a quiet room, decline the invitation or see what happens when Saturday doesn’t work. |
| [The Penguin Problem](https://thepenguinproblem.org/) | [`penguins/`](penguins/) | Hear what each penguin is waiting for and give them a shared signal. |

Both sites use HTML, CSS, JavaScript and SVG. The walkthrough uses local rules. It has no accounts, registration service, live matching, AI calls or analytics. It saves no preferences, books no rooms and sends no invitations.

## Build

Run these commands from the repository root with Node.js. No packages or environment variables are required.

```sh
node build.cjs site
node build.cjs penguins
```

Each command replaces its own output folder. Open `dist/site/index.html` or `dist/penguins/index.html` in a browser. Links between the two sites open their public URLs.

| Domain | Cloudflare Pages build command | Output |
| --- | --- | --- |
| themissing.network | `node build.cjs site` | `dist/site` |
| thepenguinproblem.org | `node build.cjs penguins` | `dist/penguins` |

Both builds use artwork from `site/assets` and include their own social preview image. For a single HTML file containing the library demo, run `node site/standalone.cjs`. See [source notes](site/README.md) for the illustration generator.

## Tests

Run `node tests/check.cjs` to build both sites and check social metadata and PNG dimensions. Open `tests/check.html` in a browser to test the walkthrough, story, link destinations, focus restoration and layout at widths from 320 to 1920 pixels.

For a manual keyboard check, use Tab, Enter, Space and Escape to navigate the main menu, dialogs and demo. Select all three penguins, give the signal, and continue to the library link. Repeat with reduced motion enabled.
