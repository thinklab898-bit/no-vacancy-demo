/* NO VACANCY v0.2.1 — all game content (English-native, fixed scenario, zero RNG) */
window.GAME_DATA = {
  title: 'NO VACANCY',
  version: '0.2.1',

  ui: {
    hook: '2 impostors broke in. Find the contradiction. Lock their doors.',
    hook2: 'Watch the cameras. Call the rooms. One wrong lock is a warning — two breaks the night.',
    start: 'START SHIFT — 02:30 AM',
    notes: 'Sound on: soft rain, a ringing switchboard, one steel bolt. STREAMER MODE caps volume and softens the flash. 2× SPEED halves every wait.',
    streamer: 'STREAMER MODE',
    speed: '2× SPEED',
    on: 'ON',
    off: 'OFF',
    rotateHint: 'Turn your phone sideways for the full desk.',
    hudShift: 'NIGHT SHIFT',
    ariaDesk: 'No Vacancy Motel front desk at night: a four-way CCTV monitor, a paper floor plan of rooms 201 to 206, and a switchboard telephone.',
    ariaCams: {
      hallway: 'Open camera 01, hallway',
      parking: 'Open camera 02, parking lot',
      lobby: 'Open camera 03, lobby',
      laundry: 'Open camera 04, laundry room'
    },
    ariaMonitor: 'Open the CCTV monitor',
    ariaFloorplan: 'Open the rooms 201 to 206 floor plan and guest sheet',
    ariaPhone: 'Pick up the switchboard telephone'
  },

  /* One-time 3-step guided beat (a soft amber ring on the real desk objects + one short hint pill). */
  guide: {
    step1: '1. Tap the monitor — spot what changed',
    step2: '2. Tap Rooms 201–206 — check their card',
    step3: '3. Tap the phone — catch the lie',
    final: 'Now lock the 2 impostors.',
    skip: 'SKIP'
  },

  /* Seconds spent in block 0 and block 1 before the clock moves on.
     Block 2 (05:00 AM) lasts until both impostor rooms are sealed. */
  blockDur: [135, 135],
  blockBaseMin: [150, 240, 300],

  blocks: [
    {
      time: '02:30 AM', agoTime: '01:00 AM',
      startLine: '02:30 AM — The hallway lights flicker. Compare each camera with 1H AGO, then call the room.',
      incoming: [{ at: 5, room: '204' }, { at: 65, room: '201' }]
    },
    {
      time: '04:00 AM', agoTime: '02:30 AM',
      startLine: '04:00 AM — The front door stayed locked all night. The lobby floor says otherwise.',
      incoming: [{ at: 5, room: '206' }, { at: 60, room: '205' }, { at: 120, room: '204' }]
    },
    {
      time: '05:00 AM', agoTime: '04:00 AM',
      startLine: '05:00 AM — One hour to dawn. Seal both impostors before 06:00 AM.',
      incoming: [{ at: 5, room: '206' }, { at: 60, room: '205' }, { at: 120, room: '204' }]
    }
  ],

  /* states[hour] = camera image for that hour.
     hour 0 = 01:00 AM (clean baseline), hour 1 = 02:30 AM, hour 2 = 04:00 AM, hour 3 = 05:00 AM.
     Block b shows states[b + 1] as NOW and states[b] as 1H AGO. */
  cams: {
    hallway: { num: '01', name: 'HALLWAY', states: ['normal', 'anomaly', 'anomaly', 'anomaly'] },
    parking: { num: '02', name: 'PARKING LOT', states: ['normal', 'anomaly', 'anomaly', 'anomaly'] },
    lobby: { num: '03', name: 'LOBBY', states: ['normal', 'normal', 'anomaly', 'anomaly'] },
    laundry: { num: '04', name: 'LAUNDRY', states: ['normal', 'anomaly', 'anomaly', 'anomaly'] }
  },

  cctvUi: {
    rec: 'REC',
    now: '● NOW',
    ago: '◷ 1H AGO',
    live: 'LIVE',
    hint: 'Same camera, one hour apart. Compare the two pictures.'
  },

  /* Five sharp investigative questions — every room answers every one of them. */
  questions: [
    { id: 'q1', tag: 'ALIBI', q: 'Where exactly have you been since check-in?' },
    { id: 'q2', tag: 'HALL / LAUNDRY', q: 'Did you hear anything in the hallway or laundry?' },
    { id: 'q3', tag: 'WINDOW', q: 'What’s right outside your window?' },
    { id: 'q4', tag: 'CAR', q: 'Is your car still parked where you left it?' },
    { id: 'q5', tag: 'ITEM', q: 'What’s the one thing you brought in tonight?' }
  ],

  roomOrder: ['201', '202', '203', '204', '205', '206'],
  fakes: ['204', '206'],

  rooms: {
    '201': {
      short: 'Marlene', name: 'Marlene Okafor', party: '1 guest',
      car: 'None — her son dropped her off', window: 'Parking lot', extra: 'Shares a wall with the ice machine',
      quirk: 'Knits one gray scarf all night — swears she’s “almost done.”',
      fake: false,
      greet: [
        'Front desk? The ice machine is rattling my wall again. I’m not stepping out of 201 until this scarf is done.',
        'Still me, dear. 201. The ice machine finally quit — now I can hear the rain.',
        'Yes, dear? I’m at 4,102 stitches. Don’t tell me the power’s out.'
      ],
      q1: [
        'In 201, dear — same chair, needles in my lap, door locked. I haven’t been anywhere else all night.',
        'Room 201. I counted stitches to stay awake — 4,102 and climbing.',
        'Still 201. I’ve been right here since my son dropped me off at nine.'
      ],
      q2: [
        'Only the ice machine and the rain. No footsteps out there — I’d hear them through this thin wall.',
        'Nothing but rain on the window. This corridor’s been quiet all night.',
        'Only the rain and the heater ticking. Nobody’s walked past this door — I’d have heard.'
      ],
      q3: [
        'The parking lot, dear — two wet cars out there, and neither one is mine.',
        'Still the lot. A blue hatchback and a green wagon. Two cars, same as an hour ago.',
        'The parking lot, looking soggy. Two cars and no more — I’ve been watching them all night.'
      ],
      q4: [
        'I don’t drive, dear. My son dropped me off at the door at nine — you won’t find a car of mine out there.',
        'Still no car. My son picks me up at six sharp, and I’m counting on it.',
        'No car. My son’s coming at six — I told him not to be late.'
      ],
      q5: [
        'A half-knitted gray scarf. You saw me carrying it in — that’s been my whole night.',
        'The same gray scarf, nearly done. One needle, one ball of wool, one tired old lady.',
        'Just my knitting. Gray scarf, almost finished — I’d like to see it done by dawn.'
      ],
      wrongReason: 'Marlene Okafor never left 201: the corridor stayed dry, no car of hers is in the lot, and every phone answer matched her check-in card.',
      missed: [
        'CAM 01 · HALLWAY — corridor dry, every door shut. Nobody walked out of 201.',
        'CAM 02 · PARKING LOT — only the blue hatchback and the green wagon. No car of hers.',
        'PHONE — no car, son at six, the gray scarf in her lap: every answer matched her card.'
      ],
      wrongEvidence: { src: 'assets/evidence/ev_201.webp', cap: 'CAM 01 · HALLWAY — dry corridor, every door shut' },
      breachLog: 'Room 201 was sealed. Marlene Okafor had never left 201: no car, a dry corridor, the same gray scarf. Two wrong doors — something walked out behind you.'
    },
    '202': {
      short: 'Desmond', name: 'Desmond Pruitt', party: '1 guest',
      car: 'Blue hatchback · space 2', window: 'Parking lot', extra: 'Door faces the corridor',
      quirk: 'Keeps the radio on low — dead air makes him jumpy.',
      fake: false,
      greet: [
        'Yeah? Sorry — radio’s up. Who’s this?',
        '202. Radio’s been cutting in and out all night. You hearing it too?',
        'Still 202. Dead air since about three. Not my idea of a good night.'
      ],
      q1: [
        'Room 202. I’ve been on the bed with the radio on low — the static’s louder than the storm.',
        '202. Haven’t moved except to fiddle with the antenna. Dead air since about three.',
        'Still 202. Radio’s been hissing since three, and I’ve been listening to every minute of it.'
      ],
      q2: [
        'Only rain and my radio. Nobody’s walked that corridor — it’s been dead still.',
        'Quiet. Just static and a click on this line. No footsteps out in the hall.',
        'Nothing. This hallway’s been as quiet as my radio — and my radio’s been dead.'
      ],
      q3: [
        'Parking lot. I can see my blue hatchback in space 2 from the bed — right by the ice machine.',
        'The lot. Blue hatchback’s still in space 2, getting rained on. Best view I’ve got.',
        'Still the parking lot. Two cars out there now — mine in space 2 and that green wagon.'
      ],
      q4: [
        'Blue hatchback. Space 2, by the ice machine. Been there since I checked in.',
        'Blue hatchback’s still in space 2. Nobody’s going to steal that thing.',
        'Space 2. Blue hatchback. Count the wheels if you like — I’m not going out in that rain.'
      ],
      q5: [
        'A little battery radio. It’s been on low since check-in — dead air makes me jumpy.',
        'Just my radio and a bag of pretzels. The radio’s mostly static now.',
        'The radio. Still on, still static. I can’t sleep without it.'
      ],
      wrongReason: 'Desmond Pruitt is in 202. His blue hatchback never left space 2, the corridor outside his door stayed dry, and his answers matched his card.',
      missed: [
        'CAM 02 · PARKING LOT — blue hatchback still in space 2, where he said it was.',
        'CAM 01 · HALLWAY — corridor dry, 202’s door shut. Nobody walked out.',
        'PHONE — static radio, space 2, blue hatchback: every answer matched his card.'
      ],
      wrongEvidence: { src: 'assets/evidence/ev_202.webp', cap: 'CAM 02 · PARKING LOT — blue hatchback, space 2' },
      breachLog: 'Room 202 was sealed. Desmond Pruitt had never left 202: blue hatchback still in space 2, radio still on. Two wrong doors — something walked out behind you.'
    },
    '203': {
      short: 'Priya', name: 'Priya Raghavan', party: '1 guest',
      car: 'None — her brother picks her up at six', window: 'Parking lot', extra: 'Door faces the corridor',
      quirk: 'Drinks vending-machine ginger ale like it’s medicine.',
      fake: false,
      greet: [
        'Hello? Oh — is the ice machine off yet?',
        '203. The lights flickered once a minute ago. Did you see that?',
        'Hi again. Room 203. My lamp’s buzzing something awful.'
      ],
      q1: [
        'I’m in 203, on the bed with a warm ginger ale. Living the dream.',
        '203. Reading by the lamp. Still here — not going anywhere till my brother comes.',
        'Room 203. I’ve been reading under this buzzing lamp since ten. It’s giving me a headache.'
      ],
      q2: [
        'I heard the ice machine rattle once. Nothing in the hall — just the rain on the walkway.',
        'A light flicker, that’s all. Nobody knocked, nobody walked past my door.',
        'Just the lamp buzzing and the rain. No footsteps out there — I’ve been listening.'
      ],
      q3: [
        'The parking lot. Two cars out there — a blue hatchback and a green wagon. Not mine, sadly.',
        'Same lot. Blue hatchback and the green wagon. My brother’s due at six, so I’m watching for his.',
        'The parking lot. Still just the two cars. My brother’s late, like always.'
      ],
      q4: [
        'I don’t have a car — my brother’s picking me up at six. He’s always late.',
        'Still no car. Unless you count my brother’s, and he’s not here yet.',
        'No car, I told you. Six o’clock, my brother. I’ll be waiting out front with my bag.'
      ],
      q5: [
        'A six-pack of vending-machine ginger ale and a paperback. You watched me buy the ginger ale.',
        'The ginger ale and a paperback with a cracked spine. I’m on my third can.',
        'Ginger ale and a book. The vending machine’s been my only visitor all night.'
      ],
      wrongReason: 'Priya Raghavan is in 203. No car to her name, no fourth car in the lot, a dry corridor — and every answer matched her check-in card.',
      missed: [
        'CAM 02 · PARKING LOT — the only cars at check-in were 202, 205 and 206. None is Priya’s.',
        'CAM 01 · HALLWAY — corridor dry, 203’s door shut.',
        'PHONE — no car, brother at six, warm ginger ale: every answer matched her card.'
      ],
      wrongEvidence: { src: 'assets/evidence/ev_203.webp', cap: 'CAM 02 · PARKING LOT — the only cars at check-in: 202, 205, 206. None is Priya’s.' },
      breachLog: 'Room 203 was sealed. Priya Raghavan had never left 203: no car, warm ginger ale, lamp still buzzing. Two wrong doors — something walked out behind you.'
    },
    '204': {
      short: 'Silas', name: 'Silas Vane', party: '1 guest',
      car: 'None — walked in from the bus depot', window: 'Rear alley', extra: 'Next to the laundry door',
      quirk: 'Hates wet floors — “never sets foot outside after midnight.”',
      fake: true,
      greet: [
        'Silas, 204. Just checking my door’s locked. I don’t leave my room after midnight — not in this rain.',
        'Silas, 204… I’ve been in my room all night. Is something going on in the hallway?',
        'Silas, 204. Why is the hallway light on outside my door? I haven’t stepped foot outside.'
      ],
      q1: [
        'Room 204. I never left it — door locked, curtains shut, not a toe past the threshold.',
        'I’ve been in 204 all night. I keep telling you — I never leave my room after midnight.',
        'Room 204. Same room since the bus depot. I haven’t walked the hall once.'
      ],
      q2: [
        'Nothing. Not a sound. The laundry’s been empty and quiet all night — I’d have heard a machine.',
        'I heard the hallway light buzzing, that’s all. The laundry room’s been dead quiet.',
        'No. And don’t look at me — I hate wet floors. I haven’t come near the laundry door.'
      ],
      q3: [
        'The parking lot, luckily. I’ve been watching the rain hit the cars — nice view for a wet night.',
        'Parking lot. I can see it from my window — the cars, the rain, all of it.',
        'Same as before — parking lot. I’ve had the curtains open all night.'
      ],
      q4: [
        'I came on foot — bus depot, remember? No car of mine out there.',
        'No car. I walked in from the bus depot. You wrote it down yourself.',
        'No car. I don’t drive. And I haven’t left this room to go looking for one.'
      ],
      q5: [
        'Just my slippers. My boots are dry by the door — I never set foot outside after midnight.',
        'My slippers. Dry boots by the door. You can check them yourself — dry as a bone.',
        'A pair of slippers, that’s all. I never crossed that threshold tonight.'
      ],
      sealedLine: 'ROOM 204 SEALED — the wet prints stop dead at the door. The phone line goes dead.',
      log: 'Room 204 swore it never left its room. Cam 01 showed wet barefoot prints running from the laundry door to 204; Cam 04’s mirror showed it standing behind the glass.',
      clue: 'ROOM 204 — swore it never left. CAM 01: wet barefoot prints from the laundry door to 204, its door ajar. CAM 04: a silhouette in the mirror. PHONE: claims a parking-lot window — its card says rear alley.'
    },
    '205': {
      short: 'Greta', name: 'Greta Lindholm & Bo', party: '2 guests',
      car: 'Green station wagon · end of the row', window: 'Rear alley', extra: 'Door faces the corridor',
      quirk: 'Keeps the Weather Channel on all night — “rain sounds like company.”',
      fake: false,
      greet: [
        'Yes? Keep your voice down, my husband’s asleep.',
        '205. The weatherman says rain till dawn. Thought you’d like to know.',
        'Still 205. Bo hasn’t stirred. Rain’s easing up, they say.'
      ],
      q1: [
        '205, dear. Bo’s snoring in the other bed and the Weather Channel’s on low — that’s my night.',
        'Still 205. Weather Channel on for company. Neither of us has stepped out.',
        'Room 205. Bo’s asleep, and I’m not going out in this. We’ve been in since check-in.'
      ],
      q2: [
        'Only the rain and the weatherman. Nobody’s walked past this door — Bo would’ve woken.',
        'Not a peep. Bo sleeps light, so I’d know if anyone came down the corridor.',
        'Just rain, dear. This hallway’s been quiet all night, thank goodness.'
      ],
      q3: [
        'The rear alley, dear. Just wet gravel and the back of the motel. It’s why it’s so quiet.',
        'Still the alley. Dark and wet — you can’t see much, and I’d rather not.',
        'The rear alley. Rain again. Nowhere near as interesting as the parking lot, I’m afraid.'
      ],
      q4: [
        'Green station wagon, end of the row. Bo parked it right by the puddle.',
        'The green wagon? Still there, end of the row. Wetter than when we arrived.',
        'Green wagon. End of the row. Been sitting there since we checked in.'
      ],
      q5: [
        'The TV remote and Bo’s thermos. We’d be lost without the Weather Channel.',
        'Just the remote and a flask of tea. Weather Channel’s been our company all night.',
        'The remote — Bo loses it every hour. And a thermos of tea, nearly empty.'
      ],
      wrongReason: 'Greta Lindholm and her husband are in 205. The green station wagon is exactly where Bo parked it, the corridor stayed dry, and her answers matched her card.',
      missed: [
        'CAM 02 · PARKING LOT — green station wagon still at the end of the row.',
        'CAM 01 · HALLWAY — corridor dry, 205’s door shut.',
        'PHONE — Weather Channel, two guests, green wagon: every answer matched her card.'
      ],
      wrongEvidence: { src: 'assets/evidence/ev_205.webp', cap: 'CAM 02 · PARKING LOT — green station wagon, end of the row' },
      breachLog: 'Room 205 was sealed. Greta and Bo Lindholm had never left 205: the green wagon still sits at the end of the row. Two wrong doors — something walked out behind you.'
    },
    '206': {
      short: 'Harlan', name: 'Harlan Pike', party: '1 guest',
      car: 'Silver sedan · space 1, under the neon sign', window: 'Rear alley', extra: 'Door faces the corridor',
      quirk: 'Always parks under the neon sign — “easier to find when it’s raining.”',
      fake: true,
      greet: [
        'Harlan, 206. What is it? I’m counting my receipts.',
        'Harlan, 206. You can see the lot from the desk — my silver sedan’s still under the sign, right?',
        'Harlan, 206. My silver sedan’s still right outside, isn’t it? I can see it from my window.'
      ],
      q1: [
        'Room 206. Where else would I be? I’ve been in here since I parked at ten.',
        '206, minding my own business. Counting receipts — I’m short a quarter.',
        'Still 206. Counting my change. I haven’t left this room since ten o’clock.'
      ],
      q2: [
        'Didn’t hear a thing. I keep my TV off and my ears open. Quiet hall, quiet laundry.',
        'Quiet as a grave. I even peeked into the lobby a bit ago — dry as paper, not a footprint.',
        'Nothing. Lobby’s dry, hall’s quiet, and I’ve been in 206 the whole time.'
      ],
      q3: [
        'The parking lot. I can see my silver sedan under the neon sign right from the bed.',
        'Parking lot — under the sign, where I always park. Best view in the motel.',
        'The lot. Silver sedan, neon sign. I can see it from my window, I told you.'
      ],
      q4: [
        'Silver sedan. Right outside, under the neon sign — can’t miss it.',
        'Silver sedan’s right outside. I told you — I can see it from my window.',
        'My silver sedan is right there under the neon sign. Same as when I parked it.'
      ],
      q5: [
        'An umbrella and a parking stub. Ten dollars for the space under the neon sign — best ten bucks I spent tonight.',
        'Just my umbrella and a parking stub. The umbrella’s still wet — I’m not going back out there.',
        'My umbrella and a parking stub. Ten dollars for the space under the neon sign — I’d park there again.'
      ],
      sealedLine: 'ROOM 206 SEALED — the switchboard lamp dies before the bolt stops ringing.',
      log: 'Room 206 swore the silver sedan was right outside its window. Cam 02 showed an empty bay under the neon sign; Cam 03 showed wet prints across the lobby; its card says the window faces the rear alley.',
      clue: 'ROOM 206 — swore its silver sedan was under the neon sign. CAM 02: the bay under the sign is empty. CARD: its window faces the rear alley, not the lot. CAM 03 (04:00): wet prints from the front door across the lobby.'
    }
  },

  floorplanUi: {
    title: 'ROOMS 201 – 206',
    kicker: 'NO VACANCY MOTEL · NIGHT GUEST SHEET',
    occupied: 'ALL SIX ROOMS OCCUPIED — NO VACANCY',
    rule: 'Tap a room to pick it. Stamp OK or ? as a note. Press LOCK ROOM only when a guest and the cameras disagree.',
    rule2: 'One wrong seal is forgiven. Two wrong seals and the night breaks.',
    lot: 'PARKING LOT ↑',
    alley: 'WINDOWS: REAR ALLEY',
    lotWindows: 'WINDOWS: PARKING LOT',
    corridor: 'CORRIDOR · every door faces the hall · laundry door beside 204',
    labels: { car: 'CAR', party: 'PARTY', window: 'WINDOW', extra: 'NOTE', name: 'NAME' },
    stampOk: 'STAMP OK',
    stampQ: 'STAMP ?',
    lock: 'LOCK ROOM',
    locked: 'LOCKED',
    selected: 'SELECTED',
    nowSel: 'SELECTED ROOM',
    none: 'NO ROOM SELECTED',
    wrongSeals: 'WRONG SEALS',
    hintPick: 'Pick a room on the sheet to stamp it or lock it.',
    hintReady: 'Ready to seal. Press LOCK ROOM if the guest and the cameras disagree.',
    sealedAgain: 'This room is already sealed.',
    close: '✕ BACK'
  },

  phoneUi: {
    kicker: 'SWITCHBOARD · NO VACANCY DESK LINE',
    incoming: 'INCOMING CALL',
    ringing: 'RINGING',
    idle: 'IDLE',
    onLine: 'ON LINE',
    locked: 'LOCKED',
    dialing: 'Dialing room ',
    connecting: 'Ringing… tap to skip',
    ringingLine: 'is ringing.',
    hangup: 'HANG UP',
    lockCall: 'LOCK ROOM',
    answerHint: 'Tap the RINGING line to answer, or any room to call it. Ask all five questions.',
    idleTitle: 'NO LINE OPEN',
    idleText: 'Pick up a ringing line to answer it — or dial any room 201 to 206 and ask five questions.',
    sealedLine: 'LINE SEALED — no answer.',
    lineClosed: 'Line closed.',
    desk: 'DESK',
    noRoom: 'LINE —',
    askLabel: 'ASK THE ROOM',
    asked: 'ASKED',
    greetIn: 'answered the line.',
    greetOut: 'picked up.',
    close: '✕ BACK'
  },

  warnUi: {
    kicker: 'WRONG SEAL · WARNING 1 OF 1',
    title: 'THAT ONE WAS HUMAN',
    sub: 'One warning used. A second wrong seal breaks the night.',
    evidenceKicker: 'WHAT THE CAMERAS SAW',
    missedLead: 'WHAT YOU MISSED',
    continue: 'BACK TO THE DESK',
    logLead: 'NIGHT LOG — WHAT YOU IGNORED'
  },

  overUi: {
    kicker: 'BREACH',
    title: 'THE NIGHT BROKE',
    sub: 'Two wrong seals. The bolt hit the wrong door — and the real guest walked out behind you.',
    evidenceKicker: 'THE DOOR YOU SEALED',
    missedLead: 'WHAT YOU MISSED',
    culpritsLead: 'WHERE THE IMPOSTORS WERE',
    retry: 'TRY AGAIN',
    toTitle: 'TITLE',
    logLead: 'NIGHT LOG',
    skip: 'TAP TO SKIP'
  },

  endingUi: {
    eyebrow: '06:00 AM',
    title: 'ALL CLEAR',
    sub: 'Both doors are sealed. The rain stops at dawn. Nobody checks out.',
    stats: {
      mistakes: 'MISTAKES',
      time: 'SHIFT TIME',
      locked: 'LOCKED',
      best: 'BEST STREAK'
    },
    nights: 'NIGHTS',
    again: 'WORK ANOTHER NIGHT',
    toTitle: 'TITLE',
    logLead: 'NIGHT LOG'
  },

  ringLine: function (room) {
    return 'The switchboard is blinking — ROOM ' + room + ' is ringing.';
  }
};
