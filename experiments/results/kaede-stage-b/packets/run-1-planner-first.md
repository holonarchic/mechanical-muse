# planner · ch01/s01 · brief

file: 2026-12-14T02-18-24-423Z-0002-planner-abfa61345351.json · at 2026-12-14T02:18:24.423Z · effort low · ~4052 of 60000 tokens · 20976 ms · result: completed

usage: {"calls":2,"input":12241,"output":2595,"cacheRead":3162,"reasoning":1202}

included:
- prompts/planner.md (system) 643
- item minors (fixed) (system) 27
- outline/book.md (user) 675
- outline/acts/act-1.md (user) 1435
- state/key-facts.md (user) 292
- state/threads.md (user) 16
- brief template (user) 340
- task (user) 624

omitted: [{"source":"recent story text","why":"there is nothing in it"}]

notes: []

tools offered: read_story_file, search_story, write_brief, search_reference

## message: system

You are the planner of a long story. For one scene, you turn the outline, the story state and the reader's direction into a short brief. The brief says what happens and what there is to talk about. It never says how to write it: the writer takes its manner from passages by the author.

You receive: the outline (it looks forward only), key facts and open threads, the recent story text, and perhaps the reader's direction. You can read and search the manuscript and state. When the story is set in the world of a reference book, you can also search that book for facts.

1. Decide what this scene must do. Follow the reader's direction if given; otherwise the outline. Set up later beats without resolving them.
2. Search for what the scene touches: earlier appearances of objects, promises, wounds, and how characters last left each other. When you have the search_reference tool, the story shares the reference book's world: look up facts about its people and places there rather than guessing.
3. List the events in order. Under "## Moments", pick the kinds of moment the scene holds from the list in the task. Under "## Context", list facts the scene may draw on besides its events. Facts, not phrasing; never say how much of it to use.
4. For every callback, open the source scene and copy the exact words, in the form `> "exact words" (chNN/sMM)`. Code rejects any quote that does not match. The writer echoes a callback; it never repeats it word for word.
5. Give the cast state this scene needs: wants, knows, does not know.
6. Under "## Lore", list the state files the writer should see, one path per line. Keep it short.
7. List what the scene must not do: reveals that are too early, facts it must not contradict, threads it must not resolve.
8. Write the brief with the write_brief tool, following the template. It has a size limit; if it is rejected, cut what the writer does not need, never callbacks or "Must not".

If the reader's direction reads like lasting lore (a standing fact about the world or a character, not what happens next), use it for this scene only, and end your final answer with one line: `Lasting: <the fact>`. Never store it.

Do not write the scene's prose, and do not say how it should sound: no tone, pace, length of exchanges or closing image. Never copy the reference's wording into the brief.

<rule name="minors">
Never sexualize a character who is a minor, whatever the source does.
</rule>

## message: user

<outline source="outline/book.md">
# Book: The Marks Nobody Sees

## Premise
A fan-style retelling of Rascal Does Not Dream of Bunny Girl Senpai, with the roles of the central syndrome reversed. Sakuta Azusagawa, a second-year at Minegahara High, is the one who sees what is happening. The female lead, Mai Sakurajima, a former child actress on hiatus, is not made invisible. She is hurt. Each time she reads an online post about herself, a new mark opens on her body, the same way Sakuta's younger sister Kaede's marks appeared after her bullying two years ago.

## How the central change works
- Mai stays visible and audible. Nothing about her disappears.
- Her marks follow her reading. Every post or comment she reads about herself leaves a new cut or bruise on her body within minutes. Marks do not heal quickly and stack up over days.
- The school treats Mai as part of the air, which is why nobody steps in. The online posts come from people who have never met her face to face.
- Kaede's experience in the past showed the pattern: the marks stopped when she stopped reading, though the pain of memory remained.

## Themes and mood
- Being ignored versus being watched and hurt. A crowd can wound you without looking at you.
- Care that speaks up when everyone else reads the room. Sakuta's refusal to stay silent.
- Mood: quiet dread under light, wry banter. Warm moments between Sakuta and Mai are small and earned. Blood and bruises are shown plainly, without gore.
- Romance stays chaste and about trust, feelings and care.

## Content limits
Mai is seventeen and Kaede is fifteen. Neither is written in any sexual way. No attention to their bodies beyond what the injuries require, no sexual teasing, no suggestive clothing.

## Shape and ending
- Act 1 (chapter 1, seven scenes, about 11,850 words): the first marks are seen, Mai is taken home, and Sakuta decides to act.
- Later acts (not yet planned): find who runs the account and how it reaches Mai; learn why the school's silence fits the pattern; make a classmate or the school speak up in front of her, so the reading stops mattering.
- Ending (proposed): Mai stops reading the posts because she is no longer alone with them. She decides for herself whether to return to work. Sakuta and Mai's relationship is settled on her terms, not as a reward for his effort.

## Acts planned so far
- Act 1: chapter 1, The Marks Nobody Sees (seven scenes). See outline/acts/act-1.md.
</outline>

<outline source="outline/acts/act-1.md">
## ch01 The Marks Nobody Sees

### s01 The Library  @Sakuta-Azusagawa @Mai-Sakurajima ~shonandai-library
- Last day of Golden Week, Tuesday, May 6. Sakuta comes to the library to borrow a novel Kaede asked for.
- People's eyes pass over Mai at a back table, though she is famous. Nobody approaches her.
- As she turns a page, her long sleeve slides up: a fresh red line on her wrist, an older scab under it.
- Sakuta stops and stares. She catches him. She tells him to mind his business. He asks if it is bleeding.
- She pulls the cuff down and warns him to forget it. If he talks, people will think he is unhinged. He refuses.
- She leaves. In the chair she left, a small dark spot on the seat. He looks at it for a long moment.

### s02 The Phone in Her Hand  @Sakuta-Azusagawa @Yuuma-Kunimi @Mai-Sakurajima ~enoden-line
- Wednesday, May 7, morning. On the Enoden from Fujisawa, Yuuma asks about the library. Sakuta asks about Mai.
- Yuuma gives the common knowledge: child star from age six, a huge teen period, a hiatus two years ago, rumors about her mother who managed her.
- Mai boards at Koshigoe Station. A bruise shows at her jaw under makeup. She sits two seats away.
- Her phone lights with a forum thread that has her name in the title. She scrolls. A bruise blooms on the back of her hand while she reads.
- She notices Sakuta watching. She says not to look at her like that. Yuuma notices Sakuta's stare too.
- The train runs along the coast. She gets off at Shichirigahama before them and does not look back.

### s03 Lunch  @Sakuta-Azusagawa @Mai-Sakurajima ~minegahara-high
- Lunchtime, Minegahara High. Sakuta walks into Class 3-1 and finds Mai eating alone at the back.
- Classmates talk around her. The teacher calls her name at roll and nobody answers until Sakuta speaks up.
- The cut on her wrist reopens. Blood soaks through her cuff and onto the desk. She presses a napkin to it.
- Sakuta offers his handkerchief. A boy nearby sees the blood, then looks away fast.
- Sakuta: "Why doesn't anyone say anything?" Mai: "Nobody looks at me here. That's how it works." Sakuta: "I'm looking." She goes quiet.
- He asks to see her phone. She refuses, then agrees to meet him at Shichirigahama Station after school.

### s04 Shichirigahama Platform  @Mai-Sakurajima @Sakuta-Azusagawa ~shichirigahama-station
- After school, the platform in low sun. Few students are around. The attendant machine stands by the gate.
- Mai hands over her phone with the bunny-ear cover. A forum thread: "Mai Sakurajima should just vanish," with old photos and cruel comments.
- She reads two comments aloud, flatly. A new cut opens on her collarbone. She says each one she reads costs her a mark.
- She started reading two weeks ago, after a rumor about her old office. She has told no one.
- Sakuta asks her to turn it off. She says she would read it tonight anyway. He holds the phone while she thinks.
- He tells her about Kaede: the marks on her legs, and how they stopped once she stopped reading. Mai: "So it's the reading." Sakuta: "Maybe."
- The train comes. They ride together. She sits by the window with her sleeve pulled down.

### s05 Kaede in the Doorway  @Sakuta-Azusagawa @Kaede-Azusagawa @Mai-Sakurajima ~azusagawa-apartment
- Evening. Sakuta takes Mai to the apartment to dress her wound with the kit. Mai says nothing about the building across the street yet.
- Kaede appears in the living room doorway in panda pajamas. She hides behind Sakuta and sees Mai's arm. Her face goes pale.
- Kaede, speaking through Sakuta, says to Mai: "Don't read them. Please." She explains that her own marks came when she read the group chat.
- Kaede carries the first-aid box to the threshold and sets it down. She does not step in. "The gauze in the blue tin is the good kind."
- Mai thanks her. Kaede retreats to her room with Nasuno, the cat.
- In the kitchen, Sakuta dresses the wrist. Mai: "Your sister is kind." Sakuta: "She's shy with strangers." Mai: "Then I'll be a stranger for a while."

### s06 Across the Street  @Mai-Sakurajima @Sakuta-Azusagawa ~sakurajima-apartment
- Night. Sakuta walks Mai across the street to her building, which faces his directly.
- Her phone buzzes with a voicemail from her mother, asking her to come to the studio on Monday. Mai reads the transcript. A bruise rises on her arm.
- She refuses to let him in. Her apartment is bare, with a few moving boxes. She asks him not to tell anyone how she looks right now.
- The door closes. Sakuta hears a short gasp through it. He stands in the hallway with his hand on the door, then leaves.

### s07 The Balcony  @Sakuta-Azusagawa @Kaede-Azusagawa ~azusagawa-apartment
- Late night. Sakuta stands on the balcony. Across the street, Mai is at her window with a towel on her arm. She lifts a hand. He lifts his.
- Kaede slides the door open, Nasuno in her arms, and sits on the floor. She tells him: "Once you read it, it stays in you. Keep her off it."
- Sakuta promises. He plans: meet Mai at Shichirigahama Station at seven, get the phone turned off, and find out who runs the account.
- He has no phone and no watch. He writes the meeting time on the back of his hand in pen.
</outline>

<state source="state/key-facts.md">
- Story opens Tuesday, May 6, last day of Golden Week, at Shonandai Library. [user]
- Mai Sakurajima, 17, third-year, Class 3-1 at Minegahara High. Former child actress, on hiatus about two years. [user]
- Mai's marks (cuts, bruises) appear within minutes of reading posts or comments about herself. She stays visible and audible. [user]
- Her classmates treat her as part of the air and do not speak to her. [user]
- Sakuta Azusagawa, 17, Class 2-1. Has no phone; he threw it into the sea. [user]
- Kaede Azusagawa, 15, lives with Sakuta and cannot leave the apartment. Her marks came from bullying and online posts two years ago and stopped after she left the internet. [user]
- Mai lives directly across the street from the Azusagawa apartment. [user]
- Their mother is in hospital. Their father visits monthly and pays for the apartment. [user]
- Sakuta has three raised scars across his chest from an earlier episode, cause unknown. [user]
- Mai and Kaede are minors. Never write either in a sexual way. [user]
</state>

<state source="state/threads.md">
# Open threads
</state>

<template source="brief template">
# Brief: chNN/sMM

## Purpose
What this scene must accomplish (from the reader's direction or the outline), and what it sets up without resolving.

## Events
1. …
2. …
3. …

## Moments
The kinds of moment this scene holds, from the list in the task, in the order they come. One per line.

## Context
Facts the scene may draw on besides its events: about the places, people and things in it. Facts only, never phrasing. Whether and how much of it reaches the page is the writer's call, by the author's manner.
- …

## POV / tense / setting
POV: <whose point of view, and which kind: first person, close third, omniscient, letters, …>, <tense>. <Day and time of day>, <place>, <time since previous scene>.

## Cast state (only what this scene touches)
- <Name>: wants …; knows …; does not know …

## Threads touched
- T-NNN (<state>): what to do with it in this scene; do not resolve unless the outline says so.

## Callbacks (with anchors)
> "exact words from the source" (chNN/sMM)
Use: what to call back (the object, the promise, the joke). Echo it; never repeat the line word for word.

## Lore
state/characters/<name>.md
state/world/<place>.md

## Must not
- Reveal …
- Contradict: …
</template>

<task>
Write the brief for ch01/s01 with the write_brief tool.

The reader gave no direction: follow the outline.

State files you may list under "## Lore" for the writer: state/characters/kaede-azusagawa.md, state/characters/mai-sakurajima.md, state/characters/sakuta-azusagawa.md, state/characters/yuuma-kunimi.md, state/world/azusagawa-apartment.md, state/world/enoden-line.md, state/world/minegahara-high.md, state/world/sakurajima-apartment.md, state/world/shichirigahama-station.md, state/world/shonandai-library.md

Kinds of moment, for "## Moments" (use these names):
- banter driven dialogue: Two characters trade quick, teasing exchanges full of deflection, one-liners, and escalating jabs, with the subtext carried by what each refuses to say directly.
- quiet interior reflection: The narrator pauses on a feeling or memory, turning it over in plain, understated language so that a private emotional shift lands without melodrama.
- comic physical mishap: A brief, lightly slapstick moment of bodily discomfort, misunderstanding, or accidental embarrassment, played for laughs and quickly moved past.
- grief over fading memory: Characters confront the vanishing of someone from others' minds through failed searches, blank stares, and painful disbelief, rendered with restrained sadness.
- travel and transit passage: Trains, stations, and streets are traced in measured, almost procedural detail, with time stamps and distances building a sense of distance covered and momentum.
- investigative exposition: A character explains a theory, a clue, or a half-understood piece of science or evidence, and the other character reacts with skepticism, turning information into tension.
- intimate tension and flirtation: Physical closeness and charged remarks create romantic or sexual undertones, handled with playful restraint and frequent undercutting by the other person.
- daily life scene setting: An ordinary routine such as school, work shifts, cooking, or cleaning is sketched briefly to ground the characters in a normal world before the story turns.
- confrontation and emotional breakthrough: An argument escalates into raw admission, often with a sharp physical or verbal beat, and the emotional truth comes out in a sudden, unguarded rush.
</task>

## reply

The brief for ch01/s01 is written and accepted. It has no callbacks, since this is the first scene, and it lists three state files for the writer. The reader gave no direction, so there is no lasting-lore line to record.

<final>
Brief for ch01/s01 is written. It follows the outline: Sakuta enters Shonandai Library, sees Mai's fresh wrist wound and older scab, and she sends him off. The brief keeps the cause of the marks unexplained and sets up the question without answering it. Lore files: mai-sakurajima, sakuta-azusagawa, shonandai-library.
</final>

## tool calls

### write_brief
args: {"content":"# Brief: ch01/s01\n\n## Purpose\nOpen the book. Sakuta comes to the library for a novel Kaede asked for and sees Mai Sakurajima's fresh wound. She is hurt, and nobody around her notices. Sakuta refuses to look away and she tells him to drop it. Set up that the marks are real and visible only to him. Do not explain their cause.\n\n## Events\n1. Last day of Golden Week, Tuesday, May 6. Sakuta enters Shonandai Library to borrow the novel Kaede asked for.\n2. People's eyes pass over Mai at a back table. She is famous, and nobody approaches her.\n3. As she turns a page, her long sleeve slides up: a fresh red line on her wrist, an older scab beneath it.\n4. Sakuta stops and stares. Mai catches him and tells him to mind his business. He asks whether it is bleeding.\n5. She pulls the cuff down and warns him to forget it: if he talks, people will think he is unhinged. He refuses.\n6. She leaves. Sakuta looks at a small dark spot on the chair she left, for a long moment.\n\n## Moments\n- daily life scene setting\n- banter driven dialogue\n- quiet interior reflection\n\n## Context\n- The library is in Shonandai; the day is a holiday, so the building is quiet but not empty.\n- Mai is a former child actress, on hiatus about two years. Her face is known; the people around her act as if she is not there.\n- Kaede is at home and asked Sakuta for the book. She has trouble leaving the apartment.\n- Sakuta has no phone, so he cannot check anything or call anyone.\n- The cause of the marks is not known to Sakuta yet. Do not show what makes them.\n\n## POV / tense / setting\nPOV: close third, Sakuta. Past tense. Tuesday, May 6, daytime, Shonandai Library. First scene; no time since previous scene.\n\n## Cast state (only what this scene touches)\n- Sakuta: wants the book and wants to understand the wound; knows Mai is bleeding; does not know what causes the marks or that they follow reading.\n- Mai: wants to be left alone and the wound hidden; knows she is being ignored by ev

result: Brief written (~791 tokens, 0 verified quotes).
