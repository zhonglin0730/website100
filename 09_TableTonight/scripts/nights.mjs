// Each group is a hand-picked comparison, with a reason to prefer each game.
export const nights = [
  {
    slug: 'two-player-games', label: 'Just the two of us', title: 'Three games for two in half an hour',
    players: 2, time: 30, question: 'Partners or rivals?',
    intro: 'Start with that question before reaching for the box. A shared puzzle, a quiet map and a direct duel all fit the same two seats, but each asks for a different kind of attention.',
    picks: [
      ['codenames-duet', 'Share a win', 'Sit opposite each other so each person sees one side of the key. Start here if talking through a clue is part of the fun. Check the word language on your copy.'],
      ['railroad-ink', 'Play side by side', 'Both people see the same rolls. Sit beside each other and compare the routes at the end. This is the quieter option if one of you is coming off a long shift.'],
      ['7-wonders-duel', 'Challenge each other', 'Save this one for a night when both of you want to watch the other person’s moves. Set aside the entire half hour for play and extra time to learn the victory conditions.']
    ],
    backup: 'If a third person arrives, leave Duel on the shelf. Railroad Ink holds six without needing to split into teams.'
  },
  {
    slug: 'eight-player-games', label: 'Party of eight', title: 'Eight players around one table',
    players: 8, time: 30, question: 'One group or two teams?',
    intro: 'With eight people, a game can support the head count and still leave half the room waiting. Decide whether everyone wants to act at once, debate a clue or talk about themselves.',
    picks: [
      ['sushi-party', 'Everyone holds a hand', 'Pick the menu before people sit down. Pass cards in a circle and pause for everyone to catch up between turns. Check that your copy says Party.'],
      ['codenames', 'Two teams of four', 'Put three guessers and a clue giver on each team. Sit the clue givers together on one side of the grid, with the key shielded from the six guessers.'],
      ['fun-facts', 'One shared score', 'Give each person an arrow. Try an easy topic like ideal nap length before anything personal. If the group prefers some distance, use the word game instead.']
    ],
    backup: 'If a ninth person joins, switch to Codenames and split into four and five. The other two boxes here stop at eight.'
  },
  {
    slug: '15-minute-games', label: '15-minute break', title: 'Quick games for a fifteen-minute break',
    players: 4, time: 15, question: 'How firm is the finish time?',
    intro: 'At a table of four, choose a game you already know if you only have fifteen minutes. A new teach and a full fifteen-minute game rarely fit into the same short break.',
    picks: [
      ['happy-salmon', 'A tight deadline', 'Set up an open space for people to move. A ninety-second round leaves room for a demonstration and a rematch. Check whether everyone is comfortable with the actions.'],
      ['qwixx', 'Something seated', 'Pass out score sheets and show one example roll. Everyone can mark a choice on the same roll, so a quieter player can stay involved without having to shout.'],
      ['kingdomino', 'A little more room', 'Choose this if the dominoes can stay out for the whole break. Show one connection and a crown before you begin. Save it for another day if clearing the table takes time.']
    ],
    backup: 'If the break shrinks to five minutes, keep the dominoes packed. Offer one round of Happy Salmon or let people chat.'
  },
  {
    slug: 'family-games', label: 'Family night', title: 'A family table with a younger player',
    players: 4, time: 15, question: 'What can everyone do independently?',
    intro: 'Publisher ages offer a starting point. At a table of four, match the youngest person’s comfort with speed, fine movements and counting before you choose a game.',
    picks: [
      ['dragomino', 'Age 5+ · Match terrain', 'Demonstrate a single edge match and let the child choose which egg to reveal. Keep the tone light when an egg is empty.'],
      ['dobble', 'Age 6+ · Spot the symbol', 'Lay out two cards for a practice comparison with no timer. If a race makes it hard to join in, try Dragomino instead.'],
      ['dr-eureka', 'Age 8+ · Move the pieces', 'Let everyone practise tipping the tubes before you add a challenge. Use a clear surface where a stray ball will be easy to recover.']
    ],
    backup: 'If a fifth person wants to join, Dobble has room. Confirm the age recommendation on your exact box and keep small pieces away from much younger children.'
  },
  {
    slug: 'solo-board-games', label: 'Solo puzzles', title: 'Solo board games for a quiet evening',
    players: 1, time: 45, question: 'A clear desk or a little corner?',
    intro: 'One chair can still mean a full table. Check the physical space you can leave undisturbed, then pick between a reusable drawing surface, a market of cards and a spreading landscape.',
    picks: [
      ['railroad-ink', 'A corner of the desk', 'Use one dry-erase board and a place for the dice. Keep a photo of your favourite route if you want to compare solutions after erasing.'],
      ['point-city', 'Room for a market', 'Choose this when the next resource matters as much as the next building. Make space for the common market and your own city, then check the solo setup.'],
      ['cascadia', 'Space to spread out', 'Give yourself room to expand in all directions. Pick the wildlife scoring cards first so you can plan habitats around them.']
    ],
    backup: 'If the table needs to be cleared soon, choose the drawing board. Cascadia deserves its full forty-five minutes plus sorting time.'
  },
  {
    slug: 'cooperative-games', label: 'Same team', title: 'Cooperative games for four people',
    players: 4, time: 30, question: 'Write a clue or plan a rescue?',
    intro: 'A shared win changes who you play against. It also changes who gets heard. Choose private thinking time for a quieter table or a shared map for people who enjoy talking plans through.',
    picks: [
      ['just-one', 'Keep it light', 'Three people write clues and one tries to guess. Let the guesser take a moment, then rotate so everyone gets a turn in the spotlight.'],
      ['so-clover', 'Solve each other’s puzzles', 'Give each person time to come up with associations. During the reveal, ask for two possible explanations before the group settles on an arrangement.'],
      ['forbidden-island', 'Plan a rescue together', 'Use this when reading and writing clues would get in the way. Share the island map and give the current player the final choice about their move.']
    ],
    backup: 'At five, keep Just One or So Clover! in play. The base Forbidden Island box tops out at four.'
  }
];
