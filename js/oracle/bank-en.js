// The words of the five-word card, in English. Each motif has four names (dawn, day, dusk and
// night), four lines, four readings and five small steps. The rules (tests/oracle.test.mjs
// reads every sentence): no prediction, no diagnosis, no ranks, no empty cheer; the weight is
// named first, then one small action that takes ten minutes at most and is safe for anyone.
// `a` names the motif in the sentence that says which word became the picture.
export default {
  echo: ['Your word {w} became {m} on this card.', 'This card drew your {w} as {m}.', 'The picture in the middle, {m}, came from your word {w}.'],
  echoNew: '{w} is a word I do not know yet, so this time it became {m}.',
  motifs: {
    moon: {
      a: 'a crescent moon',
      n: ['Morning Moon', 'Daytime Moon', 'Dusk Moon', 'Night-Sky Moon', 'Moon at the Window', 'Moon over the Mountains', 'Moon over the Water'],
      l: ['The moon is not full every night, and it is there every night.', 'The light need not be bright, only enough to see yourself by.', 'The missing part is not gone, only in the dark for now.', 'Waxing slowly and waning slowly both count as moving.'],
      r: [
        'You may be used to showing people your most complete side and keeping the tired part to yourself. When only a sliver shows, it is still the whole moon. Today does not have to look complete.',
        'Some things have sat with you for a long time, unsaid. Carrying them quietly takes real strength. Going slowly is not falling behind; it is keeping your own steady pace.',
        'There may have been days lately when it felt like you did not do enough. Days with progress and days without are part of the same road. Look at what is already behind you before choosing the next step.',
        'Perhaps night is the only time you get to think about your own things. What there was no room to feel in the day comes up later, and that is natural. No need to sort it yet; let it be there.',
      ],
      s: ['Tonight, find a window and look at the sky for one minute. No need to find the moon.', 'Turn your screen brightness down a notch and let your eyes rest.', 'Write down one unfinished thing that can wait until tomorrow.', 'Before bed, switch off the main light and sit by one small lamp for three minutes.', 'Cup your palms gently over your eyes and count slowly to ten.'],
    },
    boat: {
      a: 'a small boat',
      n: ['Boat in Morning Mist', 'Small Boat Afloat', 'Boat at Dusk', 'Boat in the Night', 'Boat Come to Shore'],
      l: ['Even with the oars at rest, the water still holds you up.', 'A slow boat sees the shore clearly.', 'When you do not know which way, resting on the water is allowed.', 'On days of little wind, a boat still has its own way of going.'],
      r: [
        'You are used to rowing forward on your own strength, and stopping can make you uneasy. Rest is not losing control. You do not have to push every moment to stay safely where you are. Let yourself drift a little.',
        "There may be many directions to mind lately, and you do not want to drop any. A boat can only head one way at a time, and that is not a matter of ability. Choose just today's stretch.",
        'You may be in the middle of something with no shore in sight, far from both ends. The middle is the harder part; it does not mean you went wrong. Remember where you set out from: you rowed that stretch yourself.',
        "Sometimes you load other people's luggage onto your own boat. Carrying it is your kindness, and the boat riding low is also real. Today you might look at which piece is not yours to carry.",
      ],
      s: ['Fill a basin with warm water and rest your hands in it for half a minute.', 'Lean back in a chair and let your shoulders drop a little.', 'Draw a line on paper for the water, and write the one thing you most want to set down.', 'Drink a glass of water slowly, then move to the next thing.', 'Write the one thing to look after today, and leave the rest on the shore.'],
    },
    window: {
      a: 'a window',
      n: ['Window at First Light', 'Half-Open Window', 'Window at Dusk', 'Lit Window'],
      l: ['Leave a small gap, and the air finds its own way in.', 'A window need not be wide open; a little air is enough.', 'Looking out from inside is also a kind of going out.', 'Clean glass or not, the light still gets in.'],
      r: [
        'Feeling stuck often comes from wanting to push every door and window open at once. Loosening one small thing is enough to give fresh air somewhere to come in. It does not have to happen in one go.',
        'You may have spent a while in your own room, thinking things over. Staying in is not running away; sometimes a person just needs a quiet place. When you want air, a small gap is enough.',
        'You notice what other people need, and seldom look at the view on your own side. It is fine to bring your eyes back for a while today. What is outside can wait.',
        'When one thing has circled in your mind many times, it can feel like walls on every side. From another spot, there is often a window you had not noticed. A glance is enough; no need to step out yet.',
      ],
      s: ['Go to a window, open it a little, and take three slower breaths.', 'Look out of a window for ten seconds and name three things you see.', 'Put one small thing by the window or on your desk back in its place.', 'Open the curtains and let the light in for a minute.', 'Stand as near a window as you can and listen for the sounds outside.'],
    },
    key: {
      a: 'a key',
      n: ['Key at Daybreak', 'Key on the Table', 'Key at Dusk', 'Key at Night', 'Key for Going Home', 'Key under the Eaves'],
      l: ['What you searched for so long is sometimes carried quietly with you.', 'Not every door has to be opened today.', 'A key is small, and having it in your pocket counts as ready.', 'Knowing where the door is, is already half the way.'],
      r: [
        'Hesitating over a new choice means you care. The detours you have taken and the small things you have learned are still with you. Choosing the direction that feels a little safer is enough.',
        'You may have felt that something is still missing before you are allowed to begin. Often what is already in your hands is enough for a first step. The rest can be picked up along the way.',
        'Some answers you half know already, and are not yet ready to say aloud. There is no hurry; there is always some distance between knowing and saying. You can cover it at your own speed.',
        'You have kept things safe for many people, remembering what they like and what is hard for them. That care can be turned toward yourself too. Ask what you need most right now.',
      ],
      s: ['Write down one small thing this week that went reasonably well.', 'Put your keys or wallet back in their usual place and tidy that corner.', 'Write down a question you have carried for a long time. No need to answer it.', 'Find one thing in your bag that you never use and take it out.', 'Put one thing you need for tomorrow by the door.'],
    },
    bird: {
      a: 'a small bird',
      n: ['Early Bird', 'Bird on a Branch', 'Bird at Dusk', 'Sleeping Bird'],
      l: ['Birds are not always flying; they perch a great deal too.', 'A quiet song is still heard by someone.', 'Resting on this branch does not mean never flying again.', 'Folded wings are what rest looks like.'],
      r: [
        'You may feel you have to be doing something to be of use. Stopping to look and listen has always been part of living. Pausing here, you owe no one an explanation.',
        'There are things you want to say, waiting for the right moment. Saying them quietly to yourself first is a beginning. They do not have to come out whole.',
        'You often catch small things others miss: a tone of voice, a look. That sensitivity can tire you, and it is also why you are considerate. When you are worn out, lend your ear to yourself first.',
        'Your surroundings or your rhythm may have changed lately, and you are still adjusting. Anyone landing on a new branch needs a moment to steady, and that is ordinary. Give yourself a few more days.',
      ],
      s: ['Stay quiet for one minute and count how many sounds you can hear.', 'Hum a bit of a song you like. Wrong notes are fine.', 'Send a short hello to someone who comes to mind, or leave it in drafts.', 'Step to the door or balcony and look at the sky for half a minute.', 'Stretch your arms up high, then let them come down slowly.'],
    },
    lantern: {
      a: 'a lantern',
      n: ['Lamp Still Lit', 'Lamp in Daylight', 'Lamp Just Lit', 'Lantern at Night', 'Lantern under the Eaves'],
      l: ['No need to light the whole road; seeing the next step is enough.', 'A small light is enough for one person to sit by.', 'A lamp does not hurry anyone; it only stays lit.', 'Begin where the light reaches.'],
      r: [
        'Lately you have been running through many things that have not happened yet, and that is tiring. While the mist is still there, stopping is not going backwards; it is letting your eyes adjust. You have a better sense of direction than you think.',
        'You are often the one who leaves a light on for others. The person waiting up also needs someone to ask if they are tired. Today you could ask yourself first.',
        'When there is a lot going on, it is tempting to want to see all of it at once. The small part you can see clearly is enough to decide the next step. The rest can wait until you are closer.',
        'Some worries are loudest at night and often smaller by day. No need to argue with them now; set them to one side. You have come through many nights like this one.',
      ],
      s: ['Before bed, turn off the main light and sit by one small lamp for three minutes.', 'Clear the small patch of your desk that you use most.', 'Write down the first small thing for tomorrow. Only one.', "Put your phone out of arm's reach, just for ten minutes.", 'Look at one steady point of light and breathe slowly five times.'],
    },
    sprout: {
      a: 'a new sprout',
      n: ['Sprout at Dawn', 'Sprout in the Sun', 'Sprout at Evening', 'Sprout in the Night', 'Sprout on Stone Steps'],
      l: ['Even in hard ground, soft things manage to grow.', 'What grows slowly tends to root deeply.', 'Not growing taller today is still being alive and well.', 'Even one small leaf can catch the light.'],
      r: [
        'These days may have held rules and duties that left little room to breathe, yet the wish to live well has stayed with you. Days that look unchanged are adding up, a little at a time.',
        'You may feel you started later than others. Every plant sprouts in its own time, which is easy to forget when comparing. Your own season is fine.',
        'Some changes are too small to notice, like sleeping a little more than last week. Small things count. Paying attention to them is a way of looking after yourself.',
        'You ask a lot of yourself and rarely stop to look once it is done. The parts that have already grown deserve a glance back. Not praise, only being seen.',
      ],
      s: ['Go outside, find a small plant by the path, and look at it for ten seconds.', 'Water a plant, or pour yourself a glass of water.', 'Write down one thing that is a little easier than it was last month.', 'Rest a hand on your chest and feel it rise and fall for three breaths.', 'Stand where there is light and let it fall on your hands for a minute.'],
    },
    bridge: {
      a: 'a bridge',
      n: ['Bridge in Morning Mist', 'Bridge on the River', 'Bridge at Sunset', 'Bridge under the Moon'],
      l: ['A bridge is not where you are going; it only lets you get across.', 'Looking back from halfway is a way of going forward too.', 'When you cannot let go of either side, stand on the bridge a while.', 'Walk slowly; the bridge stays where it is.'],
      r: [
        'You may be standing between two things, unsure of either. Staying in the middle for a while is allowed; there is no need to pick a side in a hurry. Take a clear look at both banks first.',
        'You are often the one who connects people, passing messages and smoothing things over. The one who does that gets tired too. Today you can be someone who simply crosses.',
        'Between who you were and who you are now, you have crossed quite a few bridges. Places that once seemed impassable turned out to have a way through. That is your own experience.',
        'Words meant for someone may be stuck on how to begin. No need to build the whole bridge at once; lay one plank, like a simple hello.',
      ],
      s: ['Think of someone who makes you feel at ease, and thank them silently for one small thing.', 'Write one big task as three small steps, and look only at the first.', 'Walk slowly from one end of the room to the other and count your steps.', 'Write a sentence you have not yet said to someone, for your eyes only.', 'Roll each shoulder three times, then shake out your hands.'],
    },
    stairs: {
      a: 'a flight of steps',
      n: ['Steps at Dawn', 'Steps in the Sun', 'Steps at Evening', 'Steps in Moonlight'],
      l: ['One step at a time; no need to see the top.', 'A lower step is easier to take.', 'Sitting on the steps to rest is still being on the way.', 'Only on looking back do you see how far up you are.'],
      r: [
        'When the goal is far off, it can feel as if you have not moved at all. Each small thing you do in a day is a step. Today it is enough to look at the one under your feet.',
        'You may be used to carrying a lot at once and thinking you can just push through. Cutting things smaller is not laziness; it is how you keep going. The next step can be lower still.',
        'You may have paused on one step for some time now. While you pause, your legs are getting their strength back. When you feel like moving, a very small step is a fine start.',
        'You care a great deal about whether you are going fast enough. Going steadily and going quickly are two ways of walking, equally worthwhile. Go with the strength you have today.',
      ],
      s: ['Take the one thing you most want to do today and cut it in half again.', 'Walk a few stairs slowly, or step in place ten times.', 'Write down one small thing you have already finished today and tick it off.', 'Set a five-minute timer and do only the start of one thing.', 'Sit down, plant both feet on the floor, and count three breaths.'],
    },
    teacup: {
      a: 'a cup of tea',
      n: ['Morning Tea', 'Afternoon Tea', 'Tea at Dusk', 'Tea before Bed', 'Tea under the Eaves', 'Tea by the Window'],
      l: ['When it rains outside, step into the dry first.', 'Tea needs a moment to cool, and so do many things.', 'With both hands around something warm, the mind slows too.', 'Finish this cup, then think of the next thing.'],
      r: [
        "Some feelings do not need to be figured out or fixed right away. Like an afternoon shower, they only need time to finish falling. You have worked hard to keep pace with everyone around you; keeping today's strength for yourself is fine.",
        'It may be a long time since you did only one thing, without thinking of another even while drinking water. One thing at a time is not wasted time. Give yourself the length of a cup of tea.',
        'You are good at hosting others and remember who likes what. When it is your turn, you tend to make do. Today, treat yourself once with the care you would give a guest.',
        'When tired, people tend to speak harshly to themselves. In the tone you would use with a friend, the same thing sounds different. Start by telling yourself it has been hard.',
      ],
      s: ['Make a warm drink, hold it in both hands, feel the warmth, then take the first sip.', 'Drink half a glass of water slowly, without looking at your phone.', 'Wash your favourite cup and put it back in its place.', 'Smell something fragrant within reach, like tea leaves, fruit or soap.', 'Sit for five minutes doing nothing at all.'],
    },
    kite: {
      a: 'a kite',
      n: ['Kite in Morning Wind', 'Kite on a Clear Day', 'Kite at Sundown', 'Kite among Stars'],
      l: ['With the string in your hand, high or low, it can come back.', 'Let out a little line when there is wind, and hold it when there is none.', 'A kite need not fly highest; in the air it is already lovely.', 'Looking up toward where you want to go is a fine start.'],
      r: [
        'There may be something you want to do that has sat untouched. No need to decide yet; simply knowing what you want matters. You could write it down first.',
        'You are often busy keeping yourself steady and seldom let yourself look forward to anything. Hoping and staying grounded can go together, like a kite and the string in your hand. It is all right to let yourself wonder.',
        'Something lately may be out of your control, like the direction of the wind. The wind is not yours to manage, but the slack of the string is. Look for the small part you can move.',
        'It has been a long time since you did something purely for fun, not to improve and not for anyone. That time is not extra; it gives a person strength to return to everything else.',
      ],
      s: ['Write down one small thing you would like to try this month.', 'Look up at the sky for half a minute and see which way the clouds go.', 'Fold something small out of paper. It does not have to be neat.', "Open a window for a moment and feel today's wind.", 'Pick one light-hearted song and listen to the end.'],
    },
    umbrella: {
      a: 'an umbrella',
      n: ['Morning Rain Umbrella', 'Rainy Day Umbrella', 'Umbrella at Dusk', 'Night Rain Umbrella', 'Umbrella under the Eaves'],
      l: ['An umbrella cannot stop all the rain, but it gets you down the road.', 'On rainy days, walking slower is only right.', 'Getting a little wet is fine; you can dry off at home.', 'Someone once held an umbrella for you; hold one for yourself.'],
      r: [
        'Several things may have come down at once lately, more than you can field. You do not have to catch every drop. Look after the small dry patch under the umbrella, and leave the rest until the rain eases.',
        'Asking for help may not come easily; doing it yourself seems quicker. Letting someone hold the umbrella now and then does not make you less capable. Thinking of one person you could ask is enough.',
        'When spirits are low, people often blame themselves for not having recovered yet. While the rain is still falling, things are simply wet. You do not have to clear up in a hurry.',
        'You have kept the rain off many people and said nothing when you got soaked. Caring for others and caring for yourself is not either-or. Today, notice first where you are wet.',
      ],
      s: ['Think of someone who once helped you and write down their name.', 'Wash your hands in warm water and dry them slowly.', 'Put on a jacket or a blanket and let yourself get a little warmer.', 'Write down one worry, fold the paper, and put it in a drawer.', 'Listen to five minutes of recorded rain or running water, doing nothing else.'],
    },
    door: {
      a: 'a door',
      n: ['Door at Daybreak', 'Door Left Ajar', 'Door for Coming Home', 'Door with a Light On'],
      l: ['A door opened a little is still open.', 'On days you would rather stay in, a closed door is good too.', 'Before going in, you can stand at the doorway a while.', 'Some doors are there so that you can come back.'],
      r: [
        'You may be weighing whether to begin something new. Time spent hesitating at the door is not wasted; it is getting ready. You can look inside first without walking in.',
        'You often leave the door open for others and seldom have a place where no one disturbs you. Closing the door to rest is not coldness. It is how you make sure you can come back.',
        'Some things have ended, and part of you has not quite walked out. No need to shut the door in a hurry, or to stay standing in the doorway. Look back now and then, and move on slowly.',
        'Only on reaching a place to relax does a person notice how long they have been tense. You have held on for quite a while. When you come in today, put down what is on your shoulders first.',
      ],
      s: ['Write down one small thing you would most like to find behind the door.', 'Walk to your door, stand there, take one deep breath, and come back.', 'Straighten the shoes or clutter by the door.', 'After entering a room, sit for one minute before doing anything else.', 'Write down a place where you relax, and one detail of it.'],
    },
    mountain: {
      a: 'a mountain',
      n: ['Mountain at Sunrise', 'Mountain Far Off', 'Mountain at Sundown', 'Mountain at Night'],
      l: ['A mountain that stays put is a kind of company.', 'Those who walk slowly get to see more of the mountain.', 'Leave the far-off for later and look at the stones by your feet.', 'When mist comes, the mountain is where it always was.'],
      r: [
        'There is a very steady part of you, and it is still there even when you have been shaken lately. Not seeing it clearly does not mean it is gone. When the mist thins, you can look again.',
        'What is in front of you may be as big as a mountain, with no obvious place to start. Every mountain is climbed from its foot, and the first step is usually small. Today, finding the foot is enough.',
        'You may be used to being the one others lean on, seldom saying you get tired too. Steady people need to sit down sometimes. That is not slacking; it is upkeep.',
        'After a long walk without arriving, it is easy to doubt the choice you made. Look back at the way you came: you are far from where you began. You walked this road one step at a time.',
      ],
      s: ['Plant both feet and feel where your soles meet the ground.', 'Look at something far away for ten seconds, then back at what is near.', 'Write down three small things that have stayed the same and steady you.', 'Stand with your back against a wall for one minute and let it hold you.', 'Find a small stone or something solid, and feel it in your hand.'],
    },
    river: {
      a: 'a river',
      n: ['River at Dawn', 'Winding River', 'River at Evening', 'River in Moonlight', 'River below the Mountains'],
      l: ['A river meets a stone, goes around, and keeps flowing.', 'Where the water runs slowest, it runs clearest.', 'No pushing needed; the river knows its way.', "Today's water is not yesterday's, and it is the same river."],
      r: [
        'You have met some things head-on for a long time, and it has worn you out. Going around is not giving in; it is another way of going. You might wonder which side takes less effort.',
        'You may feel you are not quite who you used to be. People keep changing, like the water in a river. Changed, you are still you.',
        'When a lot builds up inside, it feels stuffy, like dammed water. Letting a little flow out is enough: a few written words, or a sentence to someone you trust. It does not all have to empty at once.',
        "You often move at other people's pace and seldom ask how fast you want to go. Slower or faster are both fine; it is your river. Go at your own speed today.",
      ],
      s: ['Wash your face and notice the temperature of the water.', 'Write three lines of whatever comes to mind, and do not read them back.', 'Listen to running water, or turn on a tap and listen for ten seconds.', 'Walk slowly for five minutes with nowhere to get to.', 'Say one thing you are stuck on to yourself, out loud.'],
    },
    cat: {
      a: 'a cat',
      n: ['Morning Cat', 'Cat in the Sun', 'Cat at Dusk', 'Cat under the Moon', 'Cat under the Eaves', 'Cat at the Window', 'Cat on the Step'],
      l: ['A cat sleeps when it wants to and owes no one an apology.', 'Having found a patch of sun, stay in it a while.', 'When you would rather be left alone, walking away is fine.', 'Sitting quietly is also doing something.'],
      r: [
        'It may be a long time since you rested without a reason to give; stopping makes you feel you should be doing something. Rest does not have to be earned first. Being tired now is reason enough.',
        'You care whether others are comfortable and often give up your own seat first. Choosing the corner you like once in a while is not selfish. You are someone who needs looking after too.',
        'Sometimes you only want to be alone for a bit, and it is not that you dislike people. Coming close when you want to and being quiet when you want to is ordinary. No apology needed.',
        'Small comforts are often treated as unimportant: a soft blanket, a cup that fits the hand. They have held up a great many days. Today, notice one small thing that makes you comfortable.',
      ],
      s: ['Find a comfortable way to sit or lie down and stay for three minutes.', 'Stretch your arms and back slowly, as if you had just woken.', 'Touch something soft within reach, like a blanket or a sleeve.', 'Find a spot with light and go and sit there.', 'Watch a short clip of an animal, or recall one you found sweet.'],
    },
  },
};
