# Glossary

Each term has one meaning. Code, UI text and documents use these terms. The code name is in brackets.

| Term                                 | Meaning                                                                                       |
| ------------------------------------ | --------------------------------------------------------------------------------------------- |
| Room (`Room`)                        | A shared space for one team's estimation. Identified by a room ID.                            |
| Room ID (`RoomId`)                   | The public, human-readable name of a room, for example `sunny-otter-k7m2q9`. Not a secret.    |
| Invite link                          | The URL of a room. Anyone with the link can join.                                             |
| Participant (`Participant`)          | A person in a room. Has a display name and a role.                                            |
| Display name                         | The name a participant enters. 1 to 30 characters.                                            |
| Role (`ParticipantRole`)             | `voter` or `spectator`.                                                                       |
| Voter                                | A participant who picks cards.                                                                |
| Spectator                            | A participant who watches but does not vote.                                                  |
| Host                                 | The participant who created the room. Only the host reveals, starts a new vote or removes.    |
| Deck (`DeckDefinition`)              | The set of cards of a room. Fixed at room creation.                                           |
| Deck type (`DeckType`)               | `fibonacci`, `t-shirt` or `powers-of-two`.                                                    |
| Card (`Card`)                        | One value in a deck, for example `5`, `M` or `?`.                                             |
| Special card                         | `?` (unsure) or `☕` (need a break). It carries no estimate.                                  |
| Vote                                 | The card a voter picked in the current round.                                                 |
| Round (`Round`)                      | One estimation cycle. Its state is `voting` or `revealed`.                                    |
| Reveal                               | The host action that shows all votes. The round state becomes `revealed`.                     |
| New vote                             | The host action that clears all votes. The round state becomes `voting`.                      |
| Result summary (`RoundSummary`)      | Average, vote count, consensus and distribution of a revealed round.                          |
| Consensus                            | At least two votes, and all votes have the same card.                                         |
| Command (`RoomCommand`)              | A request to change a room, for example `vote` or `reveal`.                                   |
| Rule violation (`RoomRuleViolation`) | The reason a command is refused, for example `not-host`.                                      |
| Room service (`RoomService`)         | The port the UI uses to read and change rooms.                                                |
| Adapter                              | An implementation of the room service, for example the local adapter.                         |
| Membership (`RoomMembership`)        | The link between this browser and a participant in a room.                                    |
