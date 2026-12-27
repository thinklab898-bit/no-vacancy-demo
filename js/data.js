/* NO VACANCY — all game content (English-native, fixed scenario, zero RNG) */
window.GAME_DATA = {
  title: 'NO VACANCY',

  ui: {
    hook: 'All six rooms are full. Watch the cameras. Call the rooms. Seal any guest who doesn’t match — before 06:00 AM.',
    hook2: 'A wrong seal gets one warning. Two wrong seals and the night breaks.',
    start: 'START SHIFT — 01:00 AM',
    notes: 'Sound on: soft rain, a ringing switchboard, one steel bolt. STREAMER MODE caps volume and softens the flash.',
    streamer: 'STREAMER MODE',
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
    ariaFloorplan: 'Open the rooms 201 to 206 floor plan and guest sheet',
    ariaPhone: 'Pick up the switchboard telephone'
  },

  /* Seconds spent in block 0 and block 1 before the clock moves on.
     Block 2 (04:00 AM) lasts until both impostor rooms are sealed. */
  blockDur: [135, 135],
  blockBaseMin: [60, 150, 240],

  blocks: [
    {
      time: '01:00 AM', agoTime: '12:00 AM',
      startLine: '01:00 AM — All six rooms are occupied. Not a sound in the corridor.',
      incoming: [{ at: 6, room: '204' }, { at: 55, room: '201' }]
    },
    {
      time: '02:30 AM', agoTime: '01:00 AM',
      startLine: '02:30 AM — The hallway lights flicker. The cameras have new pictures.',
      incoming: [{ at: 6, room: '204' }, { at: 55, room: '206' }]
    },
    {
      time: '04:00 AM', agoTime: '02:30 AM',
      startLine: '04:00 AM — The front door stayed locked all night. The lobby floor says otherwise.',
      incoming: [{ at: 6, room: '206' }, { at: 55, room: '205' }, { at: 110, room: '204' }]
    }
  ],

  /* states[block] = camera image for that time block.
     NOW looks at states[block]; 1H AGO looks at states[block - 1] (before 01:00 = normal). */
  cams: {
    hallway: { num: '01', name: 'HALLWAY', states: ['normal', 'anomaly', 'anomaly'] },
    parking: { num: '02', name: 'PARKING LOT', states: ['normal', 'anomaly', 'anomaly'] },
    lobby: { num: '03', name: 'LOBBY', states: ['normal', 'normal', 'anomaly'] },
    laundry: { num: '04', name: 'LAUNDRY', states: ['normal', 'anomaly', 'anomaly'] }
  },

  cctvUi: {
    rec: 'REC',
    now: '● NOW',
    ago: '◷ 1H AGO',
    live: 'LIVE',
    hint: 'Same camera, one hour apart. Compare the two pictures.'
  },

  questions: {
    q1: 'Where are you right now?',
    q2: 'Is your car still outside?'
  },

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
        'In 201, where else? Needles in my lap and the door locked.',
        '201. Same chair, same scarf, same rain.',
        'Room 201. I counted stitches to stay awake — 4,102.'
      ],
      q2: [
        'I don’t drive. My son dropped me off at the door — you won’t find a car of mine out there.',
        'Still no car, dear. I keep telling you.',
        'No car. My son picks me up at six sharp.'
      ],
      wrongReason: 'Marlene Okafor never left 201: no car in the lot, a dry corridor outside her door, and every answer matches her check-in card.',
      wrongEvidence: { src: 'assets/evidence/ev_201.webp', cap: 'CAM 01 · HALLWAY — dry corridor, every door shut' },
      breachLog: 'Room 201 was sealed. Marlene Okafor had never left 201: no car, a dry corridor, the same scarf. Two wrong doors — something walked out behind you.'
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
        'Room 202. I’ve been listening to the static — it’s louder than the storm.',
        '202. The radio’s cutting out. Heard a click on this line, too.',
        'Still 202. Dead air since about three, but I’m in.'
      ],
      q2: [
        'Blue hatchback. Space 2, by the ice machine. Been there all night.',
        'Blue hatchback’s still in space 2. It’s not a car anyone’s going to steal.',
        'Space 2. Blue hatchback. Count the wheels if you like.'
      ],
      wrongReason: 'Desmond Pruitt is in 202. His blue hatchback never left space 2, and the corridor outside his door is dry.',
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
        '203. Reading by the lamp. Still here.',
        'Room 203. Not going anywhere till my brother shows up.'
      ],
      q2: [
        'I don’t have a car — my brother’s picking me up at six. He’s always late.',
        'Still no car. Unless you count my brother’s, and he’s not here yet.',
        'No car, I told you. Six o’clock, my brother.'
      ],
      wrongReason: 'Priya Raghavan is in 203. No car to her name, no fourth car in the lot, and every answer matches her check-in card.',
      wrongEvidence: { src: 'assets/evidence/ev_203.webp', cap: 'CAM 02 · PARKING LOT — only three cars all night: 202, 205, 206' },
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
        'Room 204. I never left it.',
        'My room. 204. I haven’t left my room — I told you, I never leave my room.',
        'Room 204. Same room. I never left my room.'
      ],
      q2: [
        'I came on foot — bus depot, remember? No car of mine out there.',
        'No car. I walked in from the bus depot. You wrote it down yourself.',
        'No car. I don’t drive. I haven’t left this room.'
      ],
      sealedLine: 'ROOM 204 SEALED — the wet prints stop dead at the door. The phone line goes dead.',
      log: 'Room 204 swore it never left its room. Cam 01 showed wet footprints at its door; Cam 04’s mirror showed it standing behind the glass.'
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
        '205. Bo’s snoring in the other bed, Weather Channel on low.',
        'Still 205. Weather Channel on for company.',
        'Room 205. Bo’s asleep, and I’m not going out in this.'
      ],
      q2: [
        'Green station wagon, end of the row. Bo parked it right by the puddle.',
        'The green wagon? Still there, end of the row.',
        'Green wagon. End of the row. Been sitting there since we checked in.'
      ],
      wrongReason: 'Greta Lindholm and her husband are in 205. The green station wagon is exactly where Bo parked it, and nobody has come through the lobby.',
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
        'Harlan, 206. My silver sedan’s still right outside, isn’t it? I can see it from my window.',
        'Harlan, 206. You can see the lot from the desk — my silver sedan’s still under the sign, right?'
      ],
      q1: [
        'Room 206. Where else would I be?',
        'Room 206, minding my own business.',
        '206. Still in my room. Counting my change — I’m short a quarter.'
      ],
      q2: [
        'Silver sedan. Right outside, under the neon sign — can’t miss it.',
        'Silver sedan’s right outside. I told you — I can see it from my window.',
        'My silver sedan is right there under the neon sign. Same as when I parked it.'
      ],
      sealedLine: 'ROOM 206 SEALED — the switchboard lamp dies before the bolt stops ringing.',
      log: 'Room 206 swore the silver sedan was right outside. Cam 02 showed an empty bay under the neon sign; Cam 03 showed wet prints across the lobby.'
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
    hangup: 'HANG UP',
    answerHint: 'Tap the RINGING line to answer, or any room to call it.',
    idleTitle: 'NO LINE OPEN',
    idleText: 'Pick up a ringing line to answer it — or dial any room 201 to 206 and ask two questions.',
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
    continue: 'BACK TO THE DESK',
    logLead: 'NIGHT LOG — WHAT YOU IGNORED'
  },

  overUi: {
    kicker: 'BREACH',
    title: 'THE NIGHT BROKE',
    sub: 'Two wrong seals. The bolt hit the wrong door — and the real guest walked out behind you.',
    evidenceKicker: 'THE DOOR YOU SEALED',
    retry: 'TRY AGAIN',
    toTitle: 'TITLE',
    logLead: 'NIGHT LOG'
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
