'use strict';
/* Words and voices. In a conversation 'a' is Arny, 'b' the keeper, 'n' the narrator.
   voice: f pitch, k mouth size (smaller = bigger creature), d syllable length, gap between syllables, cps typing speed */
const VOICES = {
  a: { f: 165, k: 1.08, d: .1, gap: .095, cps: 40, wob: .32, type: 'sawtooth', vol: .5 },
  n: { f: 92, k: .92, d: .2, gap: .2, cps: 27, wob: .08, type: 'triangle', vol: .7, cave: 1 },
};
const PROLOGUE = [
  ['n', 'The sun did not set. It guttered, like a candle in a draft, and went out.'],
  ['n', 'Twelve Keepers cut the last of its light into embers, and each carried one into the dark.'],
  ['n', 'They believed that fire feeds on feeling. Every laugh, every song, every tear burned it lower.'],
  ['n', 'So they swore the Stillness. Each gave the fire the thing they felt most, and then felt nothing.'],
  ['n', 'It has been dusk for nine hundred years. In all that time, no one in Veyrhal has laughed.'],
  ['n', 'Then came Arny, knight of the Order of the Open Tap, who had been told of a party at the Last Ember.'],
  ['a', 'Yoooo. Is this the line?'],
];
const EPILOGUE = [
  ['n', 'The sun came up over Veyrhal on a Tuesday. No one alive knew what to do about it.'],
  ['n', 'Twelve Keepers stood in a field, very still, each holding a cold can they had been handed.'],
  ['a', 'Okay so THIS is the Last Ember. Told you guys it goes crazy.'],
  ['n', 'Orm welcomed someone. Brannoch hummed. And after nine hundred years, somebody laughed.'],
  ['n', 'The fire burned higher.'],
];
const ARNY_DEATHS = [
  'Bro. BRO. I was not even ready.', 'Okay that one was lag.', 'I had him. Did you see that? I had him.', 'Need like two more beers and it is OVER for this guy.',
  'My helmet was on backwards the whole time, so.', 'Whatever, I was going easy because he seems sad.', 'Tell the boys I died doing something sick.', 'Did not skip leg day. Skipped rolling day.',
];
const CAN_REMARKS = ['What is that metal.', 'That vessel is not of this age.', 'It hissed. Why did it hiss.', 'No smith in Veyrhal made that.', 'What is a Tall Boi.', 'Where are you getting those.'];
const CANS = 'Arny carries five cold cans of something called Tall Boi. Aluminium will not be discovered for eleven hundred years. The cans have no maker, no origin and an expiry date. Scholars of the Dusk were shown one and asked to be excused. Arny says he got them "from the cooler". There is no cooler.';
const ARNY_DRINKS = ['Hydration!', 'Chug chug chug!', 'For the boys!', 'That is a crisp one.'];
const ARNY_EMPTY = ['Hold on... cardio...', 'Bro I am so gassed.', 'Gimme a sec.'];

const LORE = {
  orm: {
    voice: { f: 72, k: .72, d: .2, gap: .19, cps: 25, wob: .1, type: 'sawtooth', vol: .75, cave: 1 },
    intro: [
      ['b', 'Halt. This gate has been shut nine hundred years. I have outlived its hinges.'],
      ['a', 'Sick gate, bro. Is this the Last Ember? I heard the party goes crazy.'],
      ['b', 'There is no party. There is the Dusk, and the twelve who keep it.'],
      ['a', 'TWELVE hosts? Dude. How big is this thing.'],
      ['b', 'I gave the fire my welcome, so that it might burn one more age. I have none left for you.'],
      ['a', 'All good, big man. I brought my own drinks.']],
    two: 'The gate does not tire.', kill: 'The gate remains shut.',
    outro: [
      ['b', 'The gate is open. I feel... a draft.'],
      ['a', 'That is called vibes, dude.'],
      ['b', 'My ember burns brighter than it did this morning. That should not be so.'],
      ['a', 'You are welcome!'],
      ['b', '...Welcome. I had forgotten the word.']],
    gave: 'his welcome', tale: 'Orm kept an inn at the edge of the world, with a door that had no lock because it had never needed one. When the sun failed, the whole road came to him for shelter. He let in all of them. Then he gave the fire his welcome, stood up, and built the gate.',
  },
  brannoch: {
    voice: { f: 98, k: .6, d: .34, gap: .32, cps: 21, wob: .03, type: 'triangle', vol: .9, cave: 1 },
    intro: [
      ['b', 'Listen.'],
      ['a', '...'],
      ['a', 'I do not hear anything, man.'],
      ['b', 'Correct. I was the great bell of Hallowmere. My song could be heard by the drowned. I gave it to the fire.'],
      ['a', 'So you are the DJ and you are just not playing anything?'],
      ['b', 'I strike the ground now. It carries. You may wish to jump.'],
      ['a', 'Finally! A dance floor!']],
    two: 'The hour is later than you think.', kill: 'It tolled for you. I counted.',
    outro: [
      ['b', 'You jumped in time. No one has kept my time in nine centuries.'],
      ['a', 'Bro you have a MASSIVE sense of rhythm.'],
      ['b', 'There was a melody. Four notes. I cannot recall the fourth.'],
      ['a', 'Is it like, dun dun dun... DUNNN?'],
      ['b', '...It was exactly that.']],
    gave: 'his song', tale: 'Hallowmere was a city built around one bell. Couples were married inside its note, and thieves could not lie while it rang. Brannoch gave up his song so the ember would not flicker, and the city, with nothing to gather around, slowly walked away.',
  },
  ysgrim: {
    voice: { f: 58, k: .62, d: .3, gap: .27, cps: 23, wob: .16, type: 'sawtooth', vol: .8, cave: 1 },
    intro: [
      ['b', 'You stand on a lakebed. I wept it full, once. I drank it dry when I swore.'],
      ['a', 'Whoa. Talking deer.'],
      ['b', 'I am the last stag of the Wend. The herd went under in one night. I gave the fire my grief.'],
      ['a', 'Aw, dude. That is actually really sad.'],
      ['b', 'Is it? I would not know.'],
      ['a', 'Do you want like, a hug? Or...'],
      ['b', 'Lower your head, little knight. That is how we begin.']],
    two: 'The water remembers its height.', kill: 'You will be missed. I am told that is what is said.',
    outro: [
      ['b', 'There is water on my face. Explain it.'],
      ['a', 'You are crying, big guy. It is fine. I cry at every wedding.'],
      ['b', 'Forty-one. There were forty-one of them. I had stopped counting.'],
      ['a', 'Pour one out for the forty-one.'],
      ['b', 'Yes. Pour it out.']],
    gave: 'his grief', tale: 'The Wend flooded in the first dark spring. Ysgrim, who had led the herd to low ground, was the only one tall enough to keep breathing. He wept a lake. When he gave his grief away the lake vanished with it, and he has stood guard on dry mud ever since, unsure of what he is guarding.',
  },
  vessa: {
    voice: { f: 205, k: 1.12, d: .13, gap: .14, cps: 30, wob: .06, type: 'triangle', vol: .7 },
    intro: [
      ['b', 'Stop there. Nine steps is close enough.'],
      ['a', 'Oh hey. HEY. Hi. Do you come here often?'],
      ['b', 'I have not left this clearing in nine hundred years.'],
      ['a', 'So that is a yes.'],
      ['b', 'I gave the fire my touch. Whatever I hold, I do not feel. It made my aim perfect.'],
      ['a', 'I am also a perfect ten, so we have a lot in common.'],
      ['b', 'I will aim for the mouth.']],
    two: 'Eight steps. You were warned.', kill: 'He was still talking when it landed.',
    outro: [
      ['b', 'You caught my wrist. It was warm. I had forgotten that hands were warm.'],
      ['a', 'So, like... drinks?'],
      ['b', 'No.'],
      ['a', 'Respect. Totally respect that.'],
      ['b', '...You may ask again in a hundred years.'],
      ['a', 'LET\'S GO.']],
    gave: 'her touch', tale: 'Vessa planted the Thornwood by hand, one seed for each letter from a soldier who never came home. On the night of the oath she held the last letter, then the ember, and felt neither. She has not missed a shot since, and has never been glad of it.',
  },
  aun: {
    voice: { f: 118, k: .86, d: .18, gap: .17, cps: 26, wob: .12, type: 'square', vol: .32, cave: 2 },
    intro: [
      ['b', 'You have already lost. I am sorry. I am ahead of myself.'],
      ['a', 'What?'],
      ['b', 'What, you will say. I gave the fire my present moment. I have only before and after.'],
      ['a', 'Bro, same. I have no idea what I did last night.'],
      ['b', 'When I strike, my past self strikes again. Do not relax when the blow is over.'],
      ['a', 'So it is two of you. That is a two on one. That is kind of messed up.'],
      ['b', 'It was. It will be.']],
    two: 'We have been here before.', kill: 'I mourned you yesterday.',
    outro: [
      ['b', 'It is... now. It is now. How loud it is.'],
      ['a', 'Yeah man. Living in the moment. I have a tattoo about it.'],
      ['b', 'What does it say?'],
      ['a', 'It says "no regerts".'],
      ['b', 'Nine hundred years of foresight, and I did not see that coming.']],
    gave: 'the present', tale: 'Aun was timekeeper to the sun and knew to the minute when it would die. He told no one. He gave away the present so he would never again have to stand in it. The echo that follows him is the man who could have spoken up, always arriving a moment too late.',
  },
  gorrum: {
    voice: { f: 44, k: .5, d: .42, gap: .38, cps: 18, wob: .06, type: 'sawtooth', vol: .95, cave: 1 },
    intro: [
      ['b', 'Small. Loud. Go around.'],
      ['a', 'Whoa, the hill is jacked.'],
      ['b', 'I was a mountain. I was angry. I walked on cities. I gave the fire my anger, and knelt.'],
      ['a', 'That is so mature. My therapist would love you. My therapist is a goose.'],
      ['b', 'There is a bird nest on my shoulder. Do not wake it.'],
      ['a', 'I will be so quiet, bro. I SWEAR.'],
      ['b', '...You have woken it.']],
    two: 'I am still not angry.', kill: 'Shh. They are sleeping again.',
    outro: [
      ['b', 'I felt it. For one moment. I was furious with you.'],
      ['a', 'Oh no. Sorry, man.'],
      ['b', 'It passed. I did not know it could simply pass.'],
      ['a', 'Yeah dude. You just get mad, and then you get a sandwich.'],
      ['b', 'What is a sandwich.']],
    gave: 'his anger', tale: 'Before the Dusk, Gorrum was a mountain that walked, and there are three cities no map will name because of him. He knelt and gave his rage away in a day. Moss came, then birds. He has not moved a stone in nine centuries for fear of what else he might still be.',
  },
  morwen: {
    voice: { f: 250, k: 1.2, d: .22, gap: .2, cps: 24, wob: .1, type: 'sine', vol: .75, cave: 2 },
    intro: [
      ['b', 'Hush. They are all asleep. I am awake for them.'],
      ['a', 'Dang. Okay. The wings? Working for me.'],
      ['b', 'I gave the fire my sleep. In return no child of Veyrhal has had a nightmare. Nor a dream.'],
      ['a', 'You have not slept in nine hundred years? I pulled one all-nighter and joined a cult.'],
      ['b', 'I drift where your sword will not reach. Wait for me to land. Or do not. I am very tired.'],
      ['a', 'I have ups, babe. Watch this.'],
      ['b', 'Do not call me that.'],
      ['a', 'Yes ma\'am.']],
    two: 'Is it morning? It is never morning.', kill: 'Sleep. One of us should.',
    outro: [
      ['b', 'My eyes are heavy. How... unprofessional.'],
      ['a', 'Lie down, dude. I will keep watch.'],
      ['b', 'You will fall asleep within a minute.'],
      ['a', 'Zzz.'],
      ['b', '...Less than that.']],
    gave: 'her sleep', tale: 'Morwen sang the city of Lull to bed every night. When the dark came the children stopped waking from their nightmares, so she took the nightmares, and the dreams beside them, and her own sleep to seal the jar. She circles the only lit window left. It is her own.',
  },
  halvard: {
    voice: { f: 135, k: .98, d: .11, gap: .125, cps: 32, wob: .05, type: 'sawtooth', vol: .5 },
    intro: [
      ['b', 'You will want to swing when my guard is up. Everyone does. It is the last thing they want.'],
      ['a', 'Nice hat.'],
      ['b', 'I have fought four thousand duels. I gave the fire my victory. I win, and it is only a thing that occurred.'],
      ['a', 'Bro, when I win at darts I take my shirt off.'],
      ['b', 'Why?'],
      ['a', 'You will get it when you see it.'],
      ['b', 'I do not wish to see it. En garde.']],
    two: 'Better. Again.', kill: 'Four thousand and one.',
    outro: [
      ['b', 'I lost.'],
      ['a', 'Good game, good game. Fist bump?'],
      ['b', 'My heart is quick. My hands shake. I want... a rematch. I want something.'],
      ['a', 'THAT is the stuff! That is the darts feeling!'],
      ['b', 'Then I understand the shirt. I still decline it.']],
    gave: 'his victory', tale: 'Halvard and his brother crossed swords every morning for thirty years, and neither ever won. The sun went out in the middle of a bout. His brother did not see the last thrust coming. Halvard gave the fire the only victory he had ever had, and has been trying since to lose.',
  },
  ixil: {
    voice: { f: 82, k: 1.3, d: .09, gap: .11, cps: 30, wob: .2, type: 'square', vol: .3, cave: 1 },
    intro: [
      ['b', 'Mind the threads. Each is tied to a name.'],
      ['a', 'Okay, not gonna lie. Big spider. Not my favorite.'],
      ['b', 'I had eight hundred children. I gave the fire their names. I know that I loved someone. I do not know whom.'],
      ['a', 'Your mask is nice though. Is that rude? I am trying to be chill and I am super not chill.'],
      ['b', 'When I rise out of sight, look down. My shadow is honest.'],
      ['a', 'WHY WOULD YOU RISE OUT OF SIGHT.']],
    two: 'Something of mine is crying. Is it you?', kill: 'I have wrapped him. He is tidy now.',
    outro: [
      ['b', 'You screamed the entire time.'],
      ['a', 'It was a war cry.'],
      ['b', 'It was high. My youngest cried like that. Tiss. Her name was Tiss.'],
      ['a', 'Hey! That is one! Only like... a lot to go!'],
      ['b', 'Seven hundred and ninety-nine. Sit. I will remember aloud.']],
    gave: 'her children\'s names', tale: 'Ixil wove the first maps, and every road in Veyrhal follows one of her threads. Her children walked them to light the lamps when the sun failed. She forgot their names in order to keep one lamp burning. The webs are not traps. She is trying to find where they all lead.',
  },
  dreg: {
    voice: { f: 66, k: .78, d: .16, gap: .17, cps: 25, wob: .14, type: 'sawtooth', vol: .75, cave: 2 },
    intro: [
      ['b', 'The door is not locked. It never was.'],
      ['a', 'So... you can just leave?'],
      ['b', 'I gave the fire my freedom. I put on the chain myself. It is lighter than choosing.'],
      ['a', 'Dude, I cannot even choose a sandwich, so I get it.'],
      ['b', 'You will come closer. The chain will insist.'],
      ['a', 'You know what, I actually do not love where this is going.']],
    two: 'It has another length.', kill: 'He could have left. So could I.',
    outro: [
      ['b', 'You broke it. The chain. I heard it go.'],
      ['a', 'My bad! I can pay for that. I can not pay for that.'],
      ['b', 'There are a great many directions.'],
      ['a', 'Pick one, king. Any one. Just send it.'],
      ['b', '...Left. I should like to go left.']],
    gave: 'his freedom', tale: 'Dreg was the jailer of the Sunken Keep and opened every cell the night the light went out. Every prisoner ran, and in the dark not one of them got far. He decided a man who could choose that badly should not choose again. The lock on his collar has no keyhole. It has no lock.',
  },
  king: {
    voice: { f: 88, k: .82, d: .24, gap: .22, cps: 23, wob: .04, type: 'sawtooth', vol: .7, cave: 2 },
    intro: [
      ['b', 'You kneel before the King of Veyrhal.'],
      ['a', 'Oh sick. What is your name?'],
      ['b', '...'],
      ['b', 'I gave it to the fire. It was the first gift. The oath was my idea.'],
      ['a', 'Wait, you made up the no fun rule? You are the guy?'],
      ['b', 'I held a world together with silence. What have you ever held together?'],
      ['a', 'One time I carried four kegs.'],
      ['b', 'Bring the swords.']],
    two: 'I will be obeyed, if not remembered.', kill: 'Strike his name. I know how it is done.',
    outro: [
      ['b', 'If the oath was wrong, then nine hundred years were wrong. And they were mine.'],
      ['a', 'Bro. You messed up. I mess up constantly. You say sorry, and you help clean up.'],
      ['b', 'You would forgive a king that easily?'],
      ['a', 'I do not know you like that. But I am gonna call you Greg.'],
      ['b', 'Greg.'],
      ['b', '...It will do. Go up, knight. She is waiting. Tell her I am sorry.']],
    gave: 'his name', tale: 'The king saw the sun flicker on the day his daughter laughed at her own coronation. He was afraid, and he took it for proof. From that one moment he built the Stillness, and asked eleven people to break their own hearts for it. He gave his name first, so that no one could ever curse it.',
  },
  sevrin: {
    voice: { f: 178, k: 1.04, d: .19, gap: .18, cps: 25, wob: .06, type: 'triangle', vol: .8, cave: 2 },
    intro: [
      ['b', 'So. You are the noise I have been hearing.'],
      ['a', 'Arny. Hey. Is this... the Last Ember?'],
      ['b', 'I am the Last Ember. Sevrin. I laughed at my coronation, and the sun went out.'],
      ['a', 'That is a wild coincidence, dude.'],
      ['b', 'It was no coincidence. It was my fault. I gave the fire my hope, so that I would never look for morning.'],
      ['a', 'So there is no party.'],
      ['b', 'There is no party.'],
      ['a', '...'],
      ['a', 'Nah. I walked all the way here. There is gonna be a party.']],
    two: 'Why does it burn brighter when you speak?', kill: 'Quiet again. I had almost grown used to him.',
    outro: [
      ['b', 'Eleven embers, and every one of them brighter since you came. We had it backwards.'],
      ['a', 'Had what backwards?'],
      ['b', 'Fire is not eaten by feeling. It is fed by it. We starved it. Nine hundred years, we starved it.'],
      ['a', 'Oh, also, Greg says sorry.'],
      ['b', 'Who is Greg.'],
      ['a', 'Your dad.'],
      ['b', '...'],
      ['a', 'So you are saying... the world literally needs a party.'],
      ['b', 'I am saying that, yes. I cannot believe I am saying that.'],
      ['a', 'Sevrin. This is the best day of my life.'],
      ['b', '...Ha.'],
      ['n', 'And in the east, for the first time in nine hundred years, something caught.']],
    gave: 'her hope', tale: 'Sevrin was twenty-five when she was crowned and forty when she took the oath, and she had blamed herself for every hour between. The sun had been dying for an age. She only happened to be laughing. She kept the last ember nearest the sky, in case she was wrong, and never told anyone she had left it room to rise.',
  },
};
for (const id in LORE) VOICES[id] = LORE[id].voice;
