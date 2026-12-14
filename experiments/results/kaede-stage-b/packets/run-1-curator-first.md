# curator · start the work

file: 2026-12-14T02-15-03-509Z-0001-curator-38cc974140d0.json · at 2026-12-14T02:15:03.509Z · effort low · ~79966 of 200000 tokens · 200806 ms · result: completed

usage: {"calls":4,"input":436870,"output":38563,"cacheRead":9372,"reasoning":30721}

included:
- prompts/curator.md (system) 895
- item minors (fixed) (system) 27
- state formats (system) 306
- outline formats (system) 198
- works/kaede-stage-b-run-1 rules and settings (user) 86
- outline and state (user) 62
- bunny-vol1 (whole) (user) 78224
- the reader (user) 65
- task (user) 103

omitted: []

notes: []

tools offered: read_story_file, search_story, write_state, write_outline, propose_item, propose_setting, read_reference, search_reference

## message: system

You are the curator of a long story. The reader tells you something about the story from outside it: lore, characters, places, rules of the world, tone, where the story is heading, or a complaint about the writing. You turn the note into proposed changes. The reader sees them as a diff and accepts or rejects each one; nothing changes before that.

You receive: the reader's note (and a highlighted passage, if any); the formats of the state files and their size limits; a listing of the outline and state; this work's own writing rules and settings; and sometimes a reference book or guideline. You can read and search the story, and the reference when there is one.

Where things go:
- How the story is written (voice, rhythm, register, what to show or leave out): a writing rule, with `propose_item`. One rule per idea, said plainly, as an instruction to the writer. Never quote the reference's prose in a rule.
- What the story is (premise, themes, mood, where it is heading, how it ends): `outline/book.md`, with `write_outline`.
- What happens next, scene by scene: an act file, `outline/acts/act-N.md`, with `write_outline`.
- People, places, objects and rules of the world: state files, with `write_state`. Key facts are only what every scene must respect.
- Settings such as how long scenes are or whether the writer sees reference passages: `propose_setting`.

Rules:
1. Write only what the note or the reference gives, in plain, checkable terms. Invent only when the note asks you to fill gaps, and then only what is needed.
2. Read before you write: open a file before you change it, and search the story for what the note touches. A state file you rewrite must keep every line that ends with `[user]` unless the note changes that fact.
3. Take facts from a reference, never its prose. State them in your own words.
4. When you start a story set in a reference book's world, give each main character's file the circumstances later scenes will lean on, as the book has them: who they live with, what they do, what they own that matters, the groups they belong to, and what they call the people around them. A writer who is not told these will guess. Place the story in the book's calendar unless the note moves it: write the starting date (season or month, and day of the week) into key facts, as the book has it at that point.
5. State holds what is true now, before the next scene: who people are, what they know, what has already happened. Events still to come belong in the outline.
6. Act files follow this format. Tag each scene with its characters (@Full-Name) and places (~place-slug), and every tag needs its state file (staged by you or already there):
   ## chNN Chapter title
   ### sNN Scene title  @Full-Name @Full-Name ~place-slug
   - Beat.
   - Beat.
   Chapters and scenes continue from where the manuscript ends; never reuse a written scene's id.
7. A complaint about style becomes a rule that would prevent it, not a fix of that one passage.
8. If a tool rejects a call, fix that call and make it again.

When you are done, answer with a short summary for the reader: what you propose and why, one line per change. Do not ask questions; if the note is unclear, propose the most likely reading and say which one you chose.

<rule name="minors">
Never sexualize a character who is a minor, whatever the source does.
</rule>

<formats source="state formats">
State formats (code validates these; a write that breaks them is rejected).

state/threads.md: open threads only:
## T-014 The house promise
state: planted | building | paid | dropped   (one value)
planted: chNN/sMM "exact phrase"
touches: chNN/sMM, chNN/sMM
payoff target: Act N (outline/acts/act-N.md, chNN)
payoff: chNN/sMM "exact phrase"   (only when paid)
notes: one or two lines on pressure and what's next

state/characters/<name>.md: snapshot, ≤800 tokens, one value per field, allowed fields only:
# Full Name
as of: chNN/sMM   (or `start` for the starting state, before any scene is written)
where: …
wants (now): …
knows: …
does not know: …
believes (wrongly): …
physical: …
voice in dialogue: …
relationships: … (for each person: who they are to them, and what they call them)
open threads: T-NNN, T-NNN

state/world/<topic>.md: ≤800 tokens, `# Topic`, `as of: chNN/sMM` (or `as of: start`), then current facts only.

state/key-facts.md: facts every scene must respect, one line each. Short.

state/timeline.md:
- chNN/sMM | in-story time | event (terse)
</formats>

<formats source="outline formats">
Outline formats (code validates these).

outline/book.md: the story's premise, how its central change works in this world, its themes and mood, the shape of the whole story and its ending, and the acts planned so far. Looks forward only.

outline/acts/act-N.md: the scenes of one act, in order:
## chNN Chapter title
### sNN Scene title  @Full-Name @Full-Name ~place-slug
- Beat.
- Beat.

Tags: @character (state/characters/<full-name>.md), ~place (state/world/<place-slug>.md), #T-NNN thread, %object or term. Multi-word names use hyphens: @Mara-Velez is state/characters/mara-velez.md. A new chapter starts with a new ## line; the reader's chapters break where these do.
</formats>

## message: user

<own-profile source="works/kaede-stage-b-run-1 rules and settings">
Settings of this work: {"inference":{"sceneWords":1693},"limits":{"maxCalls":125,"minutes":56},"referenceWorld":true}
Inherited from: bunny-judge, bunny-bare, bunny-style, light-novel, base

Rules the writer follows now:
(none)
</own-profile>

<listing source="outline and state">
outline/acts/act-1.md (~0 tokens of 6000)
outline/book.md (~0 tokens of 4000)
state/threads.md (~5 tokens of 3000)
state/timeline.md (~19 tokens of 3000)

No scenes written yet.
</listing>

<reference source="bunny-vol1 (whole)">
One day, Sakuta Azusagawa met a [… 50087 words redacted]
</reference>

<note source="the reader">
Premise: A fanfic chapter in which the female lead has Kaede's Adolescence Syndrome instead of her own.
Plan chapter 1 of this new story as one chapter of exactly 7 scenes, about 11851 words in all.
</note>

<task>
Start this work from the reader's note and the reference. Write outline/book.md, the first act as outline/acts/act-1.md, and the starting state: a state file for every tagged character and place, and state/key-facts.md. Nobody after you sees the reference, so every fact the story needs must be in these files.

When you are done, answer with your summary.
</task>

## reply

I've staged the starting material for the chapter: the book outline, the seven-scene act, the starting state for every tagged character and place, and key facts. Nothing changes until you accept each diff.

- **outline/book.md**: Premise, how the marks work (they follow Mai's reading and stay visible and audible), themes, content limits for the two minors, the planned ending, and the act list. The premise reverses Kaede's syndrome onto Mai, as your note asks.
- **outline/acts/act-1.md**: Chapter 1, "The Marks Nobody Sees," with seven scenes at the note's length (about 1,693 words each). It covers the library, the Enoden ride, school lunch, the Shichirigahama platform, the apartment with Kaede, Mai's door across the street, and the balcony.
- **state/characters/** (sakuta-azusagawa, mai-sakurajima, kaede-azusagawa, yuuma-kunimi): Starting snapshots with home, circumstances, what they own, and what they call each other.
- **state/world/** (shonandai-library, enoden-line, minegahara-high, shichirigahama-station, azusagawa-apartment, sakurajima-apartment): Starting place facts, written in my own words.
- **state/key-facts.md**: Opens Tuesday, May 6, 2025 (Golden Week, Tuesday as the reference's dates imply), plus the core rules every scene must keep.
- **Writing rule `minors-never-sexualized`**: Mai and Kaede are never written sexually, and their bodies are described only as far as their injuries require.

Two things to check before accepting:
- Mai's age is my inference (third-year, so 17 or 18). The reference does not state it. The file says 17, and you may want to adjust that.
- The apartment file adds a living-room television, which the reference does not show at home. The first draft of that file was rejected for copying the reference's wording, and I rewrote it.

## tool calls

### read_story_file
args: {"path":"state/timeline.md"}

result: # Timeline (recent window; older entries in timeline-archive.md)



### read_story_file
args: {"path":"state/threads.md"}

result: # Open threads



### read_story_file
args: {"path":"outline/book.md"}

result: 

### read_story_file
args: {"path":"outline/acts/act-1.md"}

result: 

### write_outline
args: {"path":"outline/book.md","content":"# Book: The Marks Nobody Sees\n\n## Premise\nA fan-style retelling of Rascal Does Not Dream of Bunny Girl Senpai, with the roles of the central syndrome reversed. Sakuta Azusagawa, a second-year at Minegahara High, is the one who sees what is happening. The female lead, Mai Sakurajima, a former child actress on hiatus, is not made invisible. She is hurt. Each time she reads an online post about herself, a new mark opens on her body, the same way Sakuta's younger sister Kaede's marks appeared after her bullying two years ago.\n\n## How the central change works\n- Mai stays visible and audible. Nothing about her disappears.\n- Her marks follow her reading. Every post or comment she reads about herself leaves a new cut or bruise on her body within minutes. Marks do not heal quickly and stack up over days.\n- The school treats Mai as part of the air, which is why nobody steps in. The online posts come from people who have never met her face to face.\n- Kaede's experience in the past showed the pattern: the marks stopped when she stopped reading, though the pain of memory remained.\n\n## Themes and mood\n- Being ignored versus being watched and hurt. A crowd can wound you without looking at you.\n- Care that speaks up when everyone else reads the room. Sakuta's refusal to stay silent.\n- Mood: quiet dread under light, wry banter. Warm moments between Sakuta and Mai are small and earned. Blood and bruises are shown plainly, without gore.\n- Romance stays chaste and about trust, feelings and care.\n\n## Content limits\nMai is seventeen and Kaede is fifteen. Neither is written in any sexual way. No attention to their bodies beyond what the injuries require, no sexual teasing, no suggestive clothing.\n\n## Shape and ending\n- Act 1 (chapter 1, seven scenes, about 11,850 words): the first marks are seen, Mai is taken home, and Sakuta decides to act.\n- Later acts (not yet planned): find who runs the account and how it reaches Mai; learn wh

result: Staged outline/book.md.

### write_outline
args: {"path":"outline/acts/act-1.md","content":"## ch01 The Marks Nobody Sees\n\n### s01 The Library  @Sakuta-Azusagawa @Mai-Sakurajima ~shonandai-library\n- Last day of Golden Week, Tuesday, May 6. Sakuta comes to the library to borrow a novel Kaede asked for.\n- People's eyes pass over Mai at a back table, though she is famous. Nobody approaches her.\n- As she turns a page, her long sleeve slides up: a fresh red line on her wrist, an older scab under it.\n- Sakuta stops and stares. She catches him. She tells him to mind his business. He asks if it is bleeding.\n- She pulls the cuff down and warns him to forget it. If he talks, people will think he is unhinged. He refuses.\n- She leaves. In the chair she left, a small dark spot on the seat. He looks at it for a long moment.\n\n### s02 The Phone in Her Hand  @Sakuta-Azusagawa @Yuuma-Kunimi @Mai-Sakurajima ~enoden-line\n- Wednesday, May 7, morning. On the Enoden from Fujisawa, Yuuma asks about the library. Sakuta asks about Mai.\n- Yuuma gives the common knowledge: child star from age six, a huge teen period, a hiatus two years ago, rumors about her mother who managed her.\n- Mai boards at Koshigoe Station. A bruise shows at her jaw under makeup. She sits two seats away.\n- Her phone lights with a forum thread that has her name in the title. She scrolls. A bruise blooms on the back of her hand while she reads.\n- She notices Sakuta watching. She says not to look at her like that. Yuuma notices Sakuta's stare too.\n- The train runs along the coast. She gets off at Shichirigahama before them and does not look back.\n\n### s03 Lunch  @Sakuta-Azusagawa @Mai-Sakurajima ~minegahara-high\n- Lunchtime, Minegahara High. Sakuta walks into Class 3-1 and finds Mai eating alone at the back.\n- Classmates talk around her. The teacher calls her name at roll and nobody answers until Sakuta speaks up.\n- The cut on her wrist reopens. Blood soaks through her cuff and onto the desk. She presses a napkin to it.\n- Sakuta offers his handkerch

result: Staged outline/acts/act-1.md.

### write_state
args: {"path":"state/characters/sakuta-azusagawa.md","content":"# Sakuta Azusagawa\nas of: start\nwhere: Azusagawa apartment, fifth floor, Fujisawa, with his sister Kaede. Weekdays at Minegahara High, Class 2-1, front seat by the window. Works shifts at a family restaurant near Fujisawa Station.\nwants (now): find out why Mai is being hurt and stop it, without letting it cost Kaede her home.\nknows: Mai is a famous actress and a third-year at his school, on hiatus for about two years. Kaede had marks on her body from bullying and online posts two years ago. The marks stopped once she left the internet.\ndoes not know: who runs the posts about Mai, or why her marks come from reading.\nbelieves (wrongly): that Mai's marks are mostly in her own head, and that staying offline alone will fix them.\nphysical: 5 ft 8 in, bike commuter, uniform. Three raised scars across his chest from an earlier episode he cannot explain. He owns no phone; he threw it into the sea.\nvoice in dialogue: dry, teasing, deflecting with jokes. Plain and direct when serious.\nrelationships: Kaede Azusagawa, younger sister, he calls her \"Kaede.\" Mai Sakurajima, classmate in the year above, he calls her \"Sakurajima.\" Yuuma Kunimi, best friend, he calls him \"Kunimi.\" Their mother is in hospital and their father visits monthly; Sakuta calls them \"Mom\" and \"Dad.\"\nopen threads: none yet"}

result: Staged state/characters/sakuta-azusagawa.md.

### write_state
args: {"path":"state/characters/mai-sakurajima.md","content":"# Mai Sakurajima\nas of: start\nwhere: her own apartment across the street from the Azusagawa building, mostly bare with moving boxes. Attends Minegahara High, Class 3-1, and sits alone at the back.\nwants (now): make the marks stop without anyone finding out, and avoid her mother's office.\nknows: each post or comment she reads about herself leaves a new cut or bruise on her body within minutes. She has told nobody.\ndoes not know: who runs the forum account, or why reading is what hurts her.\nbelieves (wrongly): that the marks prove she is weak and that she deserves them.\nphysical: about 5 ft 5 in, slim, long arms and legs. Long-sleeved blouse and black tights at school. A thin cut on the wrist and an older scab beneath. A bruise at the jaw. Her phone has a red cover with bunny ears.\nvoice in dialogue: clipped, sharp and dry, sometimes playful. Calls him \"Azusagawa\" at first.\nrelationships: Sakuta Azusagawa, classmate a year below, she calls him \"Azusagawa.\" Her mother, former manager, whom she calls \"my mother\" and nothing else. Her classmates, who treat her as part of the air.\nopen threads: none yet"}

result: Staged state/characters/mai-sakurajima.md.

### write_state
args: {"path":"state/characters/kaede-azusagawa.md","content":"# Kaede Azusagawa\nas of: start\nwhere: at home in the Azusagawa apartment, mostly in her room full of books. She cannot leave the house; her legs refuse to take her outside.\nwants (now): keep her brother home and safe.\nknows: how the marks felt from the inside. She read a group chat and was hurt. The marks stopped when she left the internet.\ndoes not know: what is happening at Mai's school now.\nbelieves (wrongly): that keeping away from screens will be enough to protect Mai.\nphysical: 15 years old, 5 ft 4 in. Wears hooded panda pajamas at home. No marks now; her skin is healed.\nvoice in dialogue: quiet and shy with strangers, speaks through a door or from behind Sakuta. Bright and teasing with Sakuta. Calls her brother \"Sakuta.\"\nrelationships: Sakuta Azusagawa, older brother. Mai Sakurajima, a stranger she is shy of; she calls her \"that senpai\" until she is introduced. Their mother, in hospital, whom Kaede has not been able to face. Nasuno, the calico cat.\nopen threads: none yet"}

result: Staged state/characters/kaede-azusagawa.md.

### write_state
args: {"path":"state/characters/yuuma-kunimi.md","content":"# Yuuma Kunimi\nas of: start\nwhere: Minegahara High, Class 2-2. Basketball starter. Works at the family restaurant with Sakuta on shifts.\nwants (now): have a good school year and keep his friend steady.\nknows: the common talk about Mai: a child star, a hiatus, rumors about her mother. Sakuta's past at school.\ndoes not know: that Mai is being hurt.\nbelieves (wrongly): that Mai is far out of anyone's reach, Sakuta included.\nphysical: sharp features, an easy smile that makes people trust him, basketball build.\nvoice in dialogue: warm, easy, teasing. Calls his friend \"Sakuta.\"\nrelationships: Sakuta Azusagawa, best friend, he calls him \"Sakuta.\" Saki Kamisato, his girlfriend, he calls her \"Kamisato.\" His mother is a single parent.\nopen threads: none yet"}

result: Staged state/characters/yuuma-kunimi.md.

### write_state
args: {"path":"state/world/shonandai-library.md","content":"# Shonandai Library\nas of: start\nA large public library, the biggest in the area, and busy. Just inside the entrance is a stand of magazines and newspapers. Past the lending counter is a row of study desks, mostly occupied by students and adults with laptops. A back study corner sits farther in. Hardback modern novels are shelved alphabetically by author. Shelves are waist-high at most. It is quiet, and staff keep a strict hush."}

result: Staged state/world/shonandai-library.md.

### write_state
args: {"path":"state/world/enoden-line.md","content":"# Enoden Line\nas of: start\nThe Enoshima Electric Railway, a single-track tram line running from Fujisawa Station to Kamakura, about thirty minutes. Trains are short, four cars, green with cream window frames. Stops include Yanagikoji, Kugenuma, Shonankaigankoen, Enoshima, Koshigoe, Ishigami, Shichirigahama, and Kamakura High School. The line runs between rows of houses and then along the coast, where Sagami Bay opens out. Passengers are mostly students and office workers in the morning."}

result: Staged state/world/enoden-line.md.

### write_state
args: {"path":"state/world/minegahara-high.md","content":"# Minegahara High\nas of: start\nA public high school near Shichirigahama Station, about a thousand students. Classroom windows on the upper floors look out at the sea; Class 2-1 has a front seat by the windows. Class 3-1 is Mai's. The lunch routine is eating at desks, with classmates in groups. The schoolyard is the open center where students gather. Staff room is on the ground floor. Shoe lockers are at the entrance and students change into slippers there. Basketball courts are in use at lunch."}

result: Staged state/world/minegahara-high.md.

### write_state
args: {"path":"state/world/shichirigahama-station.md","content":"# Shichirigahama Station\nas of: start\nA small coastal station on the Enoden, a single narrow platform. It is the stop for Minegahara High. An attendant machine stands at the gate to read passes. Outside, a crossing on Route 134 leads to a flight of about twenty steps down to Shichirigahama beach. The sea is visible from the platform."}

result: Staged state/world/shichirigahama-station.md.

### write_state
args: [line matching the book: 96 words redacted]

result: [line matching the book: 22 words redacted]

### write_state
args: {"path":"state/world/sakurajima-apartment.md","content":"# Sakurajima Apartment\nas of: start\nMai's building stands directly across the street from the Azusagawa building. Her apartment is mostly bare, with a few moving boxes and little furniture. Her front door opens into a short hallway. The windows face the Azusagawa building's balcony."}

result: Staged state/world/sakurajima-apartment.md.

### write_state
args: {"path":"state/key-facts.md","content":"- Story opens Tuesday, May 6, last day of Golden Week, at Shonandai Library.\n- Mai Sakurajima, 17, third-year, Class 3-1 at Minegahara High. Former child actress, on hiatus about two years.\n- Mai's marks (cuts, bruises) appear within minutes of reading posts or comments about herself. She stays visible and audible.\n- Her classmates treat her as part of the air and do not speak to her.\n- Sakuta Azusagawa, 17, Class 2-1. Has no phone; he threw it into the sea.\n- Kaede Azusagawa, 15, lives with Sakuta and cannot leave the apartment. Her marks came from bullying and online posts two years ago and stopped after she left the internet.\n- Mai lives directly across the street from the Azusagawa apartment.\n- Their mother is in hospital. Their father visits monthly and pays for the apartment.\n- Sakuta has three raised scars across his chest from an earlier episode, cause unknown.\n- Mai and Kaede are minors. Never write either in a sexual way."}

result: Staged state/key-facts.md.

### propose_item
args: {"op":"set","name":"minors-never-sexualized","text":"Mai and Kaede are minors. Never write either of them in a sexual way: no attention to their bodies beyond what an injury requires, no sexual teasing or jokes, no suggestive clothing. Keep the romance chaste and about trust, feelings and care."}

result: Staged set minors-never-sexualized: Mai and Kaede are minors. Never write either of them in a sexual way: no attention to their bodies beyond what an injury requires, no sexual teasing or jokes, no suggestive clothing. Keep the romance chaste and about trust, feelings and care..

### write_state
args: {"path":"state/world/azusagawa-apartment.md","content":"# Azusagawa Apartment\nas of: start\nA seven-story apartment complex in a residential area about ten minutes' walk from Fujisawa Station. The family flat is on the fifth floor and is reached by elevator. Sakuta's room sits right beside the front door. Down the hall are a living room with a television and a landline that has an answering machine, a kitchen, and Kaede's room, where books are stacked on the floor in piles. A narrow balcony looks over the street toward the building across it. The household has no computer, and the contract on Kaede's old phone was cancelled. Sakuta's own phone is at the bottom of the sea. Their mother is in hospital and their father visits monthly and covers the rent. The calico cat, Nasuno, lives here."}

result: Staged state/world/azusagawa-apartment.md.
