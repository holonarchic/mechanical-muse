# scene-setter · scene prompts by kind of moment

file: 2026-12-14T02-09-00-596Z-0001-scene-setter-8ccb3d255b77.json · at 2026-12-14T02:09:00.596Z · effort low · ~5536 of 30000 tokens · 8774 ms · result: completed

usage: {"calls":1,"input":640,"output":1059,"cacheRead":7376,"reasoning":0}

included:
- prompts/scene-setter.md (system) 269
- item minors (fixed) (system) 27
- bunny-vol1 passage 1 (system) 612
- bunny-vol1 passage 2 (system) 578
- bunny-vol1 passage 3 (system) 566
- bunny-vol1 passage 4 (system) 543
- bunny-vol1 passage 5 (system) 555
- bunny-vol1 passage 6 (system) 572
- bunny-vol1 passage 7 (system) 557
- bunny-vol1 passage 8 (system) 584
- task (user) 673

omitted: []

notes: []

tools offered: none

## message: system

You are the scene-setter. You read a reference text, or a guideline, as storytelling: what each stretch of it does. You have two jobs, and the task says which one this is.

1. Kinds of moment. Name the kinds of moment the reference is made of, or tag its passages with them. A kind is what a stretch does as storytelling, described in your own words by what happens and how the author handles it. It never quotes the reference.
2. Practice prompts. Write short prompts for new scenes that a writer will practice on. Each prompt is two to four sentences: who is there, what happens, and whose point of view tells it. Never recreate a scene from the reference, and never repeat a prompt you are shown as already used. Unless the task sets them elsewhere, prompts are set in the reference's world with new events. Keep the reference's tone, because an author's manner changes with it.

Do not copy the reference's wording. Answer in the JSON the task asks for, and nothing else.

<rule name="minors">
Never sexualize a character who is a minor, whatever the source does.
</rule>

<reference source="bunny-vol1 passage 1">
Unfortunately, the day after he pissed [… 381 words redacted]
</reference>

<reference source="bunny-vol1 passage 2">
“Tempting, but during the season, the [… 348 words redacted]
</reference>

<reference source="bunny-vol1 passage 3">
It was a beautiful day. Sunday [… 355 words redacted]
</reference>

<reference source="bunny-vol1 passage 4">
A counselor came to see her [… 350 words redacted]
</reference>

<reference source="bunny-vol1 passage 5">
They took the outbound Tokaido Line [… 339 words redacted]
</reference>

<reference source="bunny-vol1 passage 6">
“I swear,” he answered immediately. “Liar.” [… 348 words redacted]
</reference>

<reference source="bunny-vol1 passage 7">
“Look how pale you are! You’re [… 344 words redacted]
</reference>

<reference source="bunny-vol1 passage 8">
He took a quick breath, trying [… 344 words redacted]
</reference>

## message: user

<task>
Write 9 new scene prompts for practice, one per line of the list below, each holding the kind of moment named.

Set them in the reference's world, with its people and its kind of narration, as new scenes with new events, never ones it already has.

Each prompt is two to four sentences: who is there, what happens, and whose point of view tells it, as the reference does.

Kinds of moment:
- banter driven dialogue: Two characters trade quick, teasing exchanges full of deflection, one-liners, and escalating jabs, with the subtext carried by what each refuses to say directly.
- quiet interior reflection: The narrator pauses on a feeling or memory, turning it over in plain, understated language so that a private emotional shift lands without melodrama.
- comic physical mishap: A brief, lightly slapstick moment of bodily discomfort, misunderstanding, or accidental embarrassment, played for laughs and quickly moved past.
- grief over fading memory: Characters confront the vanishing of someone from others' minds through failed searches, blank stares, and painful disbelief, rendered with restrained sadness.
- travel and transit passage: Trains, stations, and streets are traced in measured, almost procedural detail, with time stamps and distances building a sense of distance covered and momentum.
- investigative exposition: A character explains a theory, a clue, or a half-understood piece of science or evidence, and the other character reacts with skepticism, turning information into tension.
- intimate tension and flirtation: Physical closeness and charged remarks create romantic or sexual undertones, handled with playful restraint and frequent undercutting by the other person.
- daily life scene setting: An ordinary routine such as school, work shifts, cooking, or cleaning is sketched briefly to ground the characters in a normal world before the story turns.
- confrontation and emotional breakthrough: An argument escalates into raw admission, often with a sharp physical or verbal beat, and the emotional truth comes out in a sudden, unguarded rush.

The list:
1. banter driven dialogue
2. banter driven dialogue
3. quiet interior reflection
4. grief over fading memory
5. investigative exposition
6. intimate tension and flirtation
7. intimate tension and flirtation
8. daily life scene setting
9. confrontation and emotional breakthrough

Return only JSON: {"scenes": [{"kind": "...", "prompt": "..."}]}
</task>

## reply

{"scenes": [{"kind": "banter driven dialogue", "prompt": "Sakuta and Rio meet outside a convenience store after a long shift, and she insists he owes her a drink for a favor he doesn't remember agreeing to. Each of her jabs about his posture and his sleep schedule gets a dry comeback, and neither mentions the test coming up. Told from Sakuta's point of view."}, {"kind": "banter driven dialogue", "prompt": "Mai corners Sakuta on the rooftop during lunch and asks him to rate her new haircut as if it were a formal exam. He tries to dodge with flattery that she immediately pokes holes in, and the exchange escalates into a contest of who can be more unbothered. Told from Sakuta's point of view."}, {"kind": "quiet interior reflection", "prompt": "Sakuta walks Kaede home from the station on a quiet evening and notices she has started carrying her own key without being asked. He thinks about how small that change is and how much he missed it while he was busy. Told from Sakuta's point of view."}, {"kind": "grief over fading memory", "prompt": "Sakuta shows Rio an old class photo and asks her to point out Mai, and Rio looks at the row of faces for a long time before saying she doesn't know who he means. Sakuta keeps his voice even while he checks the photo again, trying to find the gap where she used to be. Told from Sakuta's point of view."}, {"kind": "investigative exposition", "prompt": "Rio lays out on a notebook page her theory that the Adolescence Syndrome spreads through shared attention, meaning the fewer people who look at someone, the faster that person slips away. Sakuta questions every step of the logic and points out the gaps she skipped. Told from Sakuta's point of view."}, {"kind": "intimate tension and flirtation", "prompt": "Mai and Sakuta sit too close on a crowded bench at a festival stall, sharing one paper cup of ramune. Mai dares him to admit he's been watching her instead of the fireworks, and he answers with a remark that makes her turn away to hide her face. Told from Sakuta's point of view."}, {"kind": "intimate tension and flirtation", "prompt": "Mai falls asleep against Sakuta on the late train home, and when he tries to shift her weight she mutters a complaint without waking. He decides to stay still, and she teases him in the morning about being a human pillow. Told from Sakuta's point of view."}, {"kind": "daily life scene setting", "prompt": "Sakuta works a weekday shift at the burger restaurant, moving between the fryer, the register, and the cleaning routine at close. Two coworkers trade shift gossip, and he counts the minutes until his bike ride home. Told from Sakuta's point of view."}, {"kind": "confrontation and emotional breakthrough", "prompt": "Sakuta and Mai argue in the empty apartment hallway after she accuses him of treating her disappearance like a problem to solve. He snaps that he's terrified of losing her again, and she goes silent before admitting she has been counting the days she has left. Told from Sakuta's point of view."}]}

