# Which tools could take part?

**Part of [Draft 0](README.md) · Unreviewed.** Nothing here is connected. Platform rules change, so each source shows what it said on December 22, 2026.

The answer is meant to be “whichever one the group already uses.” A group takes part when its organizer can read a message, pass on an invitation and tell people when a plan is off. An integration can save time. It can’t be a condition of joining.

| Where people already are | How a group could take part today | What to be careful about |
| --- | --- | --- |
| **Facebook group** | The organizer pastes the invitation and asks people to reply privately. | Meta [removed the Groups API](https://developers.facebook.com/docs/graph-api/changelog/version19.0) from every version on April 22, 2024. |
| **WhatsApp group** | The organizer pastes it. | WhatsApp’s [Groups API](https://developers.facebook.com/documentation/business-messaging/whatsapp/groups.md) is for Official Business Accounts and allows eight participants. The pages we read don’t describe connecting an existing group. |
| **Discord server** | The organizer posts it, or a tool creates a [scheduled event](https://docs.discord.com/developers/resources/guild-scheduled-event). Events can also be canceled that way. | The same API can list interested users. Never pass that list on. |
| **Meetup group** | The organizer creates an event. | API access [appears to depend on a Pro subscription](https://help.meetup.com/hc/en-us/articles/41467209211917-What-happens-to-my-API-access-when-my-Meetup-Pro-subscription-expires). We couldn’t open that help page to confirm the details. |
| **Bluesky and other AT Protocol apps** | Post offers that are open to anyone. | [Repositories are entirely public](https://atproto.com/specs/repository). Keep private invitations and every reply somewhere else. |
| **Mobilizon, Gancio and other ActivityPub calendars** | Post offers that are open to anyone. | The [shared event format](https://fediverse.codeberg.page/fep/fep/8a8e/) is still a draft, though it does cover cancellations. |
| **Email list or shared calendar** | Send the plain words, with a calendar file if that helps. | A calendar [reply identifies the person](https://www.rfc-editor.org/rfc/rfc5546.html). It should go to their own group, not the host. |
| **A group with its own app** | The app shows the offer, keeps replies and handles reminders. It sends other parties only the five messages. | A closed offer has to clear old replies, and a cancellation has to be treated as more urgent than a reminder. |
| **Phone, noticeboard or paper** | Read it aloud or pin it up. Ring the host to confirm receipt. | Agree on how people can check for changes before traveling. |

[Our Circle](https://ourcircle.org), which I co-founded, would be one more group with its own app. No integration exists, and it has no special role here.

## Places

| Host | How it could take part | What to be careful about |
| --- | --- | --- |
| **Library** | A librarian confirms the room, the staffing and the conditions, then sends an offer. | Room software shows that a room is free. It can’t say whether someone will be there to welcome people. |
| **Library using LibCal** | The same. Springshare describes [read and write APIs](https://springshare.com/libcal/) that might save retyping. | We haven’t tested them or read the endpoint documentation. |
| **Park, café or community center** | Whoever can authorize the space confirms it. | A referral isn’t permission. |
| **A parent with a picnic blanket** | They’re the host. They agree on a time and a place and say how to check for changes. | Hosting makes them easier to identify. They choose who hears about it. |

## Before writing an integration

The [example app](../example/README.md) shows a pasted invitation, a stand-in for a group’s own app and someone in neither. It uses pretend people.

1. Try the plain words first. Count what gets retyped, missed or sent to the wrong person.
2. Check that the tool can stop a queued reminder and show when a notice wasn’t delivered.
3. List everything the platform would learn. A bot in a private group can see more than an organizer pasting text.
4. Run the [fictional cases](cases.json) before using a real one.

Found a mistake or a change? [Open an issue](https://github.com/Andrew-Sampson/missing-network/issues) with a link to the source.
