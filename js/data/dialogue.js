// Chapter 1, the square. The lines come from story/chapter1.json, scenes 2 to 5.
// Each line has its own id, and next names the line that follows.
// who: a person id, 'you', 'voice' (the telephone) or 'story' (what happens). [name] becomes the name Frau Petersen gave you.
// choices: up to four answers. timed: the answer has a time limit, set once in config.js (choiceSeconds).
// silence: what happens when the time runs out. branch: the first condition that holds decides the next line.
// shot: where the camera stands (see world/camera.js). cue: something that happens in the world (see world/cues.js).
// count: the cardiac massage. to: how many presses, bpm: how fast, beats: lines that appear at a given press.
const is = (flag, value) => ({ flag, is: value });

export const dialogue = {
  // Scene 2. The lamp
  fp_1: { who: 'petersen', text: 'You. New. Yes?', next: 'fp_2' },
  fp_2: { who: 'you', text: 'Is it so clear?', next: 'fp_3' },
  fp_3: { who: 'petersen', text: 'You are looking up. Nobody here looks up. What do I call you?', timed: true,
    choices: [
      { text: '“Nobody.”', set: { name: 'Niemand' }, note: 'Everyone will call you Niemand.', next: 'fp_nobody' },
      { text: '“I’m new here.”', set: { name: 'Neuland' }, note: 'Everyone will call you Neuland.', next: 'fp_new' },
      { text: 'Pay for two coffees, and give one back to her.', set: { name: 'Zwei Kaffee' }, note: 'Everyone will call you Zwei Kaffee.', next: 'fp_coffee' }],
    silence: { set: { name: 'Stiller' }, note: 'Everyone will call you Stiller.', next: 'fp_quiet' } },
  fp_nobody: { who: 'petersen', text: 'Niemand. Good. A clever man once got out of a cave with that name.', next: 'fp_4' },
  fp_new: { who: 'petersen', text: 'Then you are Neuland. New land. It’s what we are to you, but let’s turn it round.', next: 'fp_4' },
  fp_coffee: { who: 'petersen', text: 'Zwei Kaffee. Nobody has ever bought me one of my own coffees.', next: 'fp_4' },
  fp_quiet: { who: 'petersen', text: 'Stiller. The quiet one. Drink.', next: 'fp_4' },
  fp_4: { who: 'petersen', text: 'Your paper is a blue cloud. Tomorrow, when it dries. Tonight you stay where it’s warm. Out here…', next: 'fp_5' },
  fp_5: { who: 'petersen', shot: 'wide', text: 'Out here is the Cour des Miracles.', next: 'fp_6' },
  fp_6: { who: 'you', text: 'Miracles is good?', next: 'fp_7' },
  fp_7: { who: 'petersen', text: 'Come back when you’re lost. Look for the lamp.', next: 'fp_8' },
  fp_8: { who: 'story', cue: 'scream', set: { scream: true }, shot: 'wide', text: 'Somebody screams a name. It is the kind of scream that makes your feet move first.', next: null },
  fp_again: { who: 'petersen', text: 'Go, [name]. The coffee waits. She doesn’t.', next: null },
  fp_midnight: { who: 'petersen', text: 'One lamp, one line. Don’t look at me like that, [name]. I only sell coffee.', next: null },

  // Scene 3. The square
  el_1: { who: 'elster', shot: 'milo', text: 'Milo! …atmet nicht… Hilfe… Hilfe!', next: 'el_2' },
  el_2: { who: 'story', shot: 'milo', text: 'He was holding his chest. Then he wasn’t holding anything. His heart has stopped.', next: 'el_3' },
  el_3: { who: 'story', shot: 'elster', text: 'Forty people are watching. She is looking at you.', timed: true, urgent: true,
    choices: [
      { text: 'Call 112.', set: { milo: 'called' }, next: 'called_1' },
      { text: 'Run and get the police.', set: { milo: 'police' }, next: 'police_1' },
      { text: 'Give him a cardiac massage.', set: { milo: 'stayed', cpr: 'yes' }, note: 'Elster sees your hands on him.', next: 'stayed_1' }],
    silence: { set: { milo: 'froze', cpr: 'no' }, note: 'Elster will remember that you watched.', next: 'froze_1' } },
  called_1: { who: 'story', shot: 'you', text: 'Two percent. It rings once.', next: 'called_2' },
  called_2: { who: 'you', text: 'Hauptbahnhof. In front. A boy. His heart. Not breathing. Bitte.', next: 'called_3' },
  called_3: { who: 'voice', shot: 'you', text: 'Stay with me. We’re coming.', next: 'called_4' },
  called_4: { who: 'story', shot: 'you', text: 'The screen goes black. It was enough.', next: 'arms_1' },
  police_1: { who: 'story', cue: 'runToPolice', shot: 'police', text: 'You have been told all your life not to run towards police. You run towards police. You hit the glass with both hands.', next: 'police_2' },
  police_2: { who: 'story', shot: 'jonas', text: 'The officer on nights looks at your face, not your papers, and reaches for his radio.', next: 'arms_1' },
  froze_1: { who: 'story', shot: 'you', text: 'You don’t move. Forty-one people are watching.', next: 'froze_2' },
  froze_2: { who: 'story', cue: 'sommerPresses', shot: 'massage', text: 'Under a blanket, a woman calls 112. The old man from the steps drags his bad leg across the wet stone, kneels down by the boy, and starts to press.', next: 'froze_3' },
  froze_3: { who: 'sommer', shot: 'massage', text: '…achtundzwanzig, neunundzwanzig, dreißig.', next: 'wall_1' },

  // Scene 3B. Somebody's arms
  arms_1: { who: 'story', cue: 'sommerPresses', shot: 'massage', text: 'You come back to the boy. The old man from the steps is already there, pressing hard, and counting.', next: 'arms_2' },
  arms_2: { who: 'sommer', shot: 'massage', text: '…achtundzwanzig, neunundzwanzig, dreißig. You. Young arms. Come.', timed: true, urgent: true,
    choices: [
      { text: 'Kneel down and take over.', set: { cpr: 'yes' }, note: 'Sommer’s arms can rest.', next: 'thirty_1' },
      { text: '“I can’t. I don’t know how.”', set: { cpr: 'no' }, note: 'Sommer remembers that you were honest.', next: 'arms_light' }],
    silence: { set: { cpr: 'no' }, next: 'arms_silent' } },
  arms_light: { who: 'sommer', shot: 'massage', text: 'Okay. Then hold the light.', next: 'wall_1' },
  arms_silent: { who: 'story', shot: 'massage', text: 'Your knees don’t bend. Sommer nods, as if that were an answer he knows, and goes on pressing.', next: 'wall_1' },

  // Scene 3A. Thirty
  stayed_1: { who: 'story', cue: 'kneel', shot: 'massage', text: 'You are on your knees before you have decided anything. You saw this once, on a poster, in a waiting room, in another country.', next: 'stayed_2' },
  stayed_2: { who: 'story', shot: 'massage', text: 'Behind you a woman under a blanket is already on the phone to 112.', next: 'thirty_2' },
  thirty_1: { who: 'story', cue: 'kneel', shot: 'massage', text: 'He moves over without stopping until your hands are where his hands were.', next: 'thirty_2' },
  thirty_2: { who: 'you', shot: 'hands', text: 'What am I doing here?', next: 'thirty_3' },
  thirty_3: { who: 'sommer', shot: 'coach', text: 'Are you counting?', next: 'thirty_4' },
  thirty_4: { who: 'you', shot: 'hands', text: 'What?', next: 'thirty_5' },
  thirty_5: { who: 'sommer', shot: 'coach', text: 'Are you counting? Middle of the chest. Arms straight. Count until thirty.', next: 'thirty_count' },
  thirty_count: { shot: 'hands', next: 'thirty_6', count: { to: 30, bpm: 110,
    start: 'Press in time with the pulse.', slow: 'Sommer: “Faster.”', fast: 'Sommer: “Slower. Let the chest come up.”', good: 'Sommer: “Good. Like this.”',
    beats: [
      { at: 3, who: 'you', text: 'What am I doing here?' }, { at: 7, who: 'you', text: 'This morning I had an address.' }, { at: 11, who: 'sommer', text: 'Harder. You don’t hurt him.' },
      { at: 15, who: 'you', text: 'Six hours ago I didn’t know this city had a smell.' }, { at: 19, who: 'you', text: 'I don’t know his name. Milo. Yes I do. She screamed it.' }, { at: 23, who: 'sommer', text: 'Not at me. Look at your hands.' },
      { at: 27, who: 'you', text: 'My mother thinks I’m asleep somewhere. What am I doing here?' }, { at: 29, who: 'you', text: 'This. I’m doing this.' }, { at: 30, who: 'sommer', text: 'Thirty. Good.' }] } },
  thirty_6: { who: 'story', shot: 'massage', text: 'Sommer bends down and gives the boy two breaths. The thin chest goes up, and down.', next: 'thirty_7' },
  thirty_7: { who: 'sommer', shot: 'coach', text: 'Again. From one.', next: 'thirty_8' },
  thirty_8: { who: 'story', shot: 'massage', text: 'Then again. You count in your own language now, out loud, and Elster has stopped screaming and is counting with you, in hers.', next: 'thirty_9' },
  thirty_9: { who: 'story', cue: 'sommerPresses', shot: 'massage', text: 'You don’t know how many thirties there are. Then Sommer’s hands slide in under yours, and he takes over without missing a beat.', next: 'wall_1' },

  // Scene 4. The red wall
  wall_1: { who: 'story', cue: 'ambulance', shot: 'wall', text: 'A siren, close. An ambulance of the fire department swings in. And stops. Between it and the boy are two hundred people in red scarves, singing.', next: 'wall_2' },
  wall_2: { who: 'story', shot: 'kalle', text: 'The paramedic is shouting from the window. The song eats it. The man in the front row sings with his eyes shut, like a man in church.', timed: true, urgent: true,
    choices: [
      { if: { word: 'platz' }, text: 'Shout: “PLATZ!”', set: { wall: 'opened' }, note: 'Kalle and the fans will remember the one who shouted.', next: 'wall_shout' },
      { text: 'Take him by the scarf and point.', set: { wall: 'opened' }, note: 'Kalle will remember that you made him look.', next: 'wall_scarf' },
      { text: 'Push through and clear a path yourself.', set: { wall: 'pushed' }, note: 'You have a split lip. So does somebody else.', next: 'wall_push' }],
    silence: { set: { wall: 'alone' }, note: 'Derya will remember going in alone.', next: 'wall_alone' } },
  wall_shout: { who: 'you', cue: 'goToKalle', shot: 'kalle', text: 'PLATZ!', next: 'wall_shout2' },
  wall_shout2: { who: 'kalle', cue: 'openWall', shot: 'wall', text: 'PLATZ! PLATZ MACHEN!', next: 'pads_1' },
  wall_scarf: { who: 'story', cue: 'goToKalle', shot: 'kalle', text: 'He looks down at your hand, and it could go either way. Then he looks where you are pointing. All the beer goes out of his face.', next: 'wall_scarf2' },
  wall_scarf2: { who: 'kalle', cue: 'openWall', shot: 'wall', text: 'Oh no. Oh no, no. Leute! LEUTE!', next: 'pads_1' },
  wall_push: { who: 'story', cue: 'pushWall', shot: 'wall', text: 'Shoulder, elbow, shoulder. Somebody pushes back. An elbow finds your mouth. The paramedic grabs her bag and runs into the gap behind you.', next: 'pads_1' },
  wall_alone: { who: 'story', shot: 'wall', text: 'The song has eleven verses. The paramedic gives up on the road. She takes her bag, puts her head down, and goes in alone.', next: 'pads_1' },
  pads_1: { who: 'derya', cue: 'deryaArrives', shot: 'massage', text: 'Everybody back!', next: 'pads_2' },
  pads_2: { who: 'story', shot: 'massage', text: 'Two pads on the thin chest. The boy jumps. Two fingers on his neck. Nobody in the world breathes.', next: 'pads_3' },
  pads_3: { who: 'derya', shot: 'derya', text: 'Er lebt.', next: 'pads_4' },
  pads_4: { who: 'you', text: 'He’s alive. I understand it without the words.', next: 'clock_1' },

  // Scene 5. Seven past midnight
  clock_1: { who: 'story', cue: 'clockStops', shot: 'clock', text: 'On the clock tower, the big hand reaches seven past midnight. It doesn’t leave.', next: 'clock_2' },
  clock_2: { who: 'story', cue: 'miracle', shot: 'court', text: 'The rain stops in the air, every drop lit from inside. Then somebody coughs. A blanket moves. The whole square stands up.', next: 'el_midnight' },
  el_midnight: { who: 'elster', text: 'Close your mouth, [name]. It’s only seven past.', branch: [{ if: { flag: 'track15' }, next: 'el_track' }], next: 'el_m2' },
  el_m2: { who: 'you', text: 'You speak my language.', next: 'el_m3' },
  el_m3: { who: 'elster', text: 'No. And you don’t speak mine. For as long as it’s seven past, nobody has to.', next: 'el_m4' },
  el_m4: { who: 'you', text: 'The boy—', next: 'el_m5' },
  el_m5: { who: 'elster', shot: 'milo', text: 'Is between two breaths. He’s safest there. When the clock moves, she’ll have him.', branch: [{ if: is('milo', 'called'), next: 'el_called' }, { if: is('milo', 'police'), next: 'el_police' }, { if: is('milo', 'stayed'), next: 'el_stayed' }], next: 'el_froze' },
  el_called: { who: 'elster', text: 'You had one phone call left in that thing, and you spent it on us. I counted.', next: 'el_train' },
  el_police: { who: 'elster', text: 'You fetched the police. To here. It was the right door. I’d like to be angry, and I can’t find where to put it.', next: 'el_train' },
  el_stayed: { who: 'elster', text: 'What did you count to?', next: 'el_stayed2' },
  el_stayed2: { who: 'you', text: 'Thirty. Then thirty. Then I don’t know.', next: 'el_stayed3' },
  el_stayed3: { who: 'elster', text: 'He’s twenty. Nobody has counted anything for him in years.', next: 'el_train' },
  el_froze: { who: 'elster', text: 'You stood there.', next: 'el_froze2' },
  el_froze2: { who: 'you', text: 'I only arrived tonight.', next: 'el_froze3' },
  el_froze3: { who: 'elster', text: 'So did everybody, once. Next time, arrive faster.', next: 'el_train' },
  el_train: { who: 'elster', text: 'Some nights the clock gets stuck on us. Then there’s one train, on track fifteen. It takes one person who can’t leave, and one who’ll go with them.', next: 'el_train2' },
  el_train2: { who: 'you', text: 'There are only fourteen tracks.', next: 'el_train3' },
  el_train3: { who: 'elster', text: 'You’re learning.', next: 'el_case' },
  el_case: { who: 'elster', text: 'My violin case. The officer took it in. I don’t go into that station. You they don’t know yet.', set: { track15: true }, next: null },
  el_track: { who: 'elster', text: 'The doors, [name]. The officer has my case. I’ll be here. It’s seven past, where would I go?', next: null },

  // Around the square
  so_1: { who: 'sommer', text: 'Danke, danke.', next: 'so_1b' },
  so_1b: { who: 'story', shot: 'sommer', text: 'He says thank you to everyone who gives him nothing.', next: null },
  so_midnight_yes: { who: 'sommer', text: 'Tomorrow your arms will hurt. That’s how you’ll know it happened. Twenty-two years I drove an ambulance. Then the leg. Then the rest.', next: 'so_yes2' },
  so_yes2: { who: 'you', text: 'I kept thinking, what am I doing here.', next: 'so_yes3' },
  so_yes3: { who: 'sommer', text: 'Everybody thinks that. The good ones count anyway.', branch: [{ if: is('wall', 'pushed'), next: 'so_lip' }], next: null },
  so_midnight_no: { who: 'sommer', text: 'Twenty-two years I drove an ambulance. Then the leg. Then the rest.', next: 'so_no2' },
  so_no2: { who: 'sommer', text: 'You put your hands in the middle of the chest, and you count until thirty. Now you know. Next time you can’t say you don’t.', branch: [{ if: is('wall', 'pushed'), next: 'so_lip' }], next: null },
  so_lip: { who: 'sommer', text: 'Here, a handkerchief for your lip. You hit the red wall with your face. That’s how I met my wife.', next: null },
  ka_1: { who: 'kalle', text: 'HAMBURG! You’re new! Everybody, he’s NEW!', next: null },
  ka_midnight: { who: 'kalle', text: 'Why am I awake?', next: 'ka_m2' },
  ka_m2: { who: 'sommer', shot: 'kalle', text: 'It’s for people who can’t go home, son.', next: null },
  ka_frozen: { who: 'story', shot: 'kalle', text: 'He is stopped in the middle of a word. His eyes are shut. You could count his teeth.', next: null },
  de_frozen: { who: 'story', shot: 'derya', text: 'FEUERWEHR, says her jacket. Her hand is still on Milo’s shoulder. You can walk all the way around her. You do.', next: null },
  jo_1: { who: 'jonas', text: 'This is the Wache. If something happens, you come here. If nothing happens, you walk on.', learn: 'wache', next: null },
  ju_1: { who: 'juno', text: 'Is that rain or are they crying on us from the bridge again?', next: null },
  ju_midnight: { who: 'juno', text: 'It’s a bucket. Tonight it’s a drum. No, not like that. Again. Yes!', next: null },
  pr_1: { who: 'preacher', text: 'And I said to the bin: brother, you too are full.', next: null },
  pr_midnight: { who: 'preacher', text: 'It answered me. Eleven years I talk to it, and tonight it answered.', next: null },
};
