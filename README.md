<img align="right" src="site/assets/mark.svg" alt="A penguin in a red scarf" width="84">

# The Missing Network

**What if no one had to go first?**

A town can have a dozen event calendars. None of them can show you the gathering that *would* happen if the right people knew about each other.

The Missing Network is a proposal for an **open coordination protocol**. The idea is to let community apps, local groups and public spaces turn separate requests into one invitation. People could participate through the groups they already trust. Each group would keep its own member list.

[**Try a Saturday at the library →**](https://themissing.network/#demo) &nbsp; · &nbsp; [**Play The Penguin Problem →**](https://thepenguinproblem.org/) &nbsp; · &nbsp; [Run locally](#build)

**Project status** · Two interactive demos are live. The library scenario is fictional. The protocol and community pilot are still proposals.

## The gathering nobody planned

Three caregivers live near each other. One wants to meet other parents but needs to bring the kids. Another would love to paint with someone. The third is free on Saturday if there's somewhere quiet to meet. They belong to two different groups.

Down the street, a library has a quiet room, a willing host and a box of watercolors. Nobody has asked for an art class.

**Who knows enough to send this invitation?**

> **Saturday, 10–11 a.m. · Riverbend Library**
>
> We’re meeting in the quiet side room for coffee and watercolors. Come paint or just talk. Kids are welcome with you. We’ll bring the supplies. Would you like to join us?

No single group had the whole picture. Together they could create a plan that none of the caregivers had to think up, post or host.

## How separate networks could work together

Imagine one caregiver using Our Circle, another replying to a nonprofit by email and a third using a neighborhood app. The library could offer a room through its own calendar. **The missing piece is a common way to ask, offer, confirm and change a plan.**

```mermaid
---
config:
  flowchart:
    wrappingWidth: 440
    rankSpacing: 26
    nodeSpacing: 24
    padding: 12
---
flowchart TD
    A["Our Circle"] --> P
    B["Public libraries"] --> P
    C["Local nonprofits"] --> P
    D["Independent<br/>community apps"] --> P
    P["The Missing Network<br/>Proposed open coordination protocol"]
    P --> I["Discover shared intentions<br/>Meet other caregivers on Saturday"]
    I --> N["Identify what would make it possible<br/>A quiet space where kids are welcome"]
    N --> H["A host confirms an offer<br/>A room, supplies and a greeter"]
    H --> V["Each group invites its own members privately<br/>Join, pass or change your mind"]
    V --> G["Saturday at the library<br/>People who had never met share a table"]
    classDef source fill:#e8f5f5,stroke:#378082,color:#102f49
    classDef protocol fill:#102f49,stroke:#102f49,color:#ffffff
    classDef step fill:#f6fafc,stroke:#7895aa,color:#102f49
    classDef gathering fill:#ffda80,stroke:#bf8316,color:#102f49
    class A,B,C,D source
    class P protocol
    class I,N,H,V step
    class G gathering
```

The arrows show contributions to a plan. **Member records stay with each group.** These are possible participants. No platforms are connected yet.

| What could cross a group boundary | What stays local |
| --- | --- |
| A need someone approved, such as space for children | Who asked, their contact details and why they need it |
| A host’s offer with time, capacity, cost and access details | Which members received the invitation |
| A headcount when necessary and safe to share | Individual replies, declines and private conversations |

Even a single request can identify someone in a small town. A group may need to generalize it or withhold it. If the quiet room falls through, the original yes expires. Each caregiver gets to decide again.

## What would make this a network?

A town should be able to add another group without moving everybody into a new database. A second town should be able to run the same process with different software, different venues and no account with us. An organizer with a phone and a printed guide should be able to participate, too.

The long-term goal is to publish shared rules, examples and code that independent teams can implement. A first test of compatibility would be for two different tools to handle the same changed booking and agree on who still needs to give permission.

Caregivers are where we’re starting. Imagine a veterans’ group and a senior center discovering enough interest for a neighborhood repair morning. Neither has to start a club. A volunteer with tools and a community workshop with an open bench could make one Saturday possible.

**Where could AI help?** An optional assistant could suggest watercolors even if nobody typed “art morning.” A simple form would also work for stating preferences. The host confirms what’s available. Each adult decides what to share and whether to go.

## Why penguins?

<img align="right" src="site/assets/the-crossing.svg" width="31%" alt="Three penguins look across the water toward one another.">

Three penguins want to swim. Each would jump if a friend went first. [Give them a signal](https://thepenguinproblem.org/) and see what changes.

When my son turned four, he wished for a friend. No other children came to his party. My wife and I started Our Circle to help families like ours find each other. Through connections we made there, 26 kids came to his fifth birthday.

I still remember sending the invitation and waiting. Finding each other was only part of the work.

[Andrew Sampson](https://www.linkedin.com/in/andrew-r-sampson/) · The Missing Network is an independent project.

## What we want to learn

The proposed pilot is for parents and caregivers raising children with special needs. Adults are the participants. Kids are welcome, and there are no child profiles.

Some caregivers might be waiting for someone else to go first. Others might only know that morning whether they can leave the house. A dependable weekly welcome could help more than any matching tool.

| Proposed pilot | What would we learn? |
| --- | --- |
| Ask caregivers about the last outing they missed. Pay caregiver advisors to set sharing rules and give them authority to pause the pilot. | When did the plan fall apart? What would have helped? |
| Plan gatherings by hand with two groups and a library. Record the host’s offer before and after hearing from the second group. | Did the library change the time, room or activity? Did the second group simply reach more people? |
| Prototype the hardest step using fictional cases. After an independent privacy review, compare manual and software coordination across eight planned gatherings. | What fell through? How much work did each plan take? Did caregivers meet someone new? |
| Hand both methods to another organizer with the same written guide. | Can they run it without calling the person who built it? |

We plan to publish the guide, code and findings, including where a phone call works just as well.

## Help test the idea

**Do you run a library program or community group?** [Try the invitation](https://themissing.network/#demo) and imagine the quiet room becomes unavailable after people accept. Who would know whom to contact? What would your organization need to do differently?

**Building community software?** What if the same person replies through two groups? How could the host avoid counting them twice without asking for both lists?

[Open an issue](https://github.com/Andrew-Sampson/missing-network/issues) with a fictional example. Tell us what you’d expect to happen and what should stay private. Please leave out names, contact details, health information and real participant stories.

## What’s in this repository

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

Run `node tests/check.cjs` to build both sites and check social metadata and PNG dimensions. Open `tests/check.html` in a browser to test the walkthrough, story, link destinations, focus restoration and layout at widths from 320 to 1440 pixels.

For a manual keyboard check, use Tab, Enter, Space and Escape to navigate the main menu, dialogs and demo. Select all three penguins, give the signal, and continue to the library link. Repeat with reduced motion enabled.
