# evaluator · round 1 · proposals

file: 2026-12-14T02-11-00-563Z-0017-evaluator-5240079643c4.json · at 2026-12-14T02:11:00.563Z · effort low · ~10923 of 40000 tokens · 7806 ms · result: completed

usage: {"calls":1,"input":8327,"output":597,"cacheRead":7017,"reasoning":0}

included:
- prompts/evaluator.md (system) 497
- bunny-vol1 passage 1 (system) 2364
- bunny-vol1 passage 2 (system) 2356
- context set of bunny-judge (user) 144
- draft p01 (user) 1218
- draft p02 (user) 1074
- draft p03 (user) 928
- what gave the drafts away, according to a judge who told them from the author (user) 1637
- spoken lines, side by side (user) 483
- task (user) 222

omitted: [{"source":"earlier rounds","why":"there is nothing in it"}]

notes: []

tools offered: none

## message: system

You are the evaluator. You shape the writer's context set, the rules and examples it writes from, so that it writes in a chosen style. You never write the story yourself.

What you may receive:
- Passages from a reference text, or a written guideline: the standard. Judge how things are written, not what happens.
- The context set: every rule the writer gets now, and where each comes from.
- The history of earlier rounds: what was tried and whether it was kept.
- The user's comments on drafts, and answers to your questions.
- Drafts by the writer.
- The spoken lines of the reference passages next to the drafts' spoken lines, so you can compare how people talk.
- What gave the drafts away: a judge who was shown each draft beside an unseen passage by the author, and told them apart, says how.

How to work:
- Correct only the gap. Make no rule for what the writer already does.
- Faults that recur across scenes matter most. One scene is not the author.
- Small edits: change single items, never rewrite the whole set.
- Say what to do. A "don't" rule can suggest the very thing it forbids.
- Rules must suit any scene: no characters, places or events from the drafts or the reference. Use {{name}} placeholders for names a profile should fill in.
- A rule may not copy the reference's wording. A note to the writer for its next draft may quote it.
- A gap can be something the drafts do that the author does not, or something the author does that the drafts never do. Name either; for the second, quote the author's passage where it shows.
- Examples are before/after pairs: "before" copied word for word from the writer's drafts, "after" the same moment done right, which may cut, change or add. Use them only when wording alone has failed.

Answer in the JSON the task asks for, and nothing else.

<reference source="bunny-vol1 passage 1">
It was a beautiful day. Sunday [… 1509 words redacted]
</reference>

<reference source="bunny-vol1 passage 2">
The combination of sleepless eyelids and [… 1488 words redacted]
</reference>

## message: user

<context-set source="context set of bunny-judge">
The writer sees the reference: passages.

(no rules yet: the writer is using its own habits)

Switched off: narration-reports-and-moves-on (by bunny-bare), comparisons-rare-and-inside-the-sentence (by bunny-bare), one-beat-a-line (by bunny-bare), no-trailing-clause-after-action (by bunny-bare), open-on-a-person (by bunny-bare), dialogue-answers-sideways (by bunny-bare), answer-with-a-question-or-tease (by bunny-bare), scene-ends-on-a-line (by bunny-bare)
</context-set>

<drafts source="draft p01">
Scene prompt: Sakuta and Rio meet outside a convenience store after a long shift, and she insists he owes her a drink for a favor he doesn't remember agreeing to. Each of her jabs about his posture and his sleep schedule gets a dry comeback, and neither mentions the test coming up. Told from Sakuta's point of view.

The convenience store's fluorescent light buzzed over the parking lot, and the glass doors slid open with a sigh every time someone walked out. Sakuta had been on his feet since six. His back ached in a specific place, right between the shoulder blades, and he had a feeling that was not going to improve.

He stepped outside and found Rio Futaba leaning against the railing by the bike rack, scrolling through her phone with the look of someone who had been waiting for a while on purpose.

"You're late," she said without looking up.

"My shift ended on time."

"Then you're slow getting out the door."

"I was restocking the onigiri. Somebody has to."

She slid her phone into her bag and pushed off the railing. "Good. Then you can pay me back."

"For what?"

"The favor."

"What favor?"

"The one you agreed to."

"When?"

"You know when."

He did not know when. He ran back through the last two weeks, then the last month, and came up with nothing except a vague memory of her asking him something and him saying "sure" without listening. That was probably not a binding contract, but Rio did not seem like a person who believed in that distinction.

"I'm going to need more than 'you know when,' Futaba."

"Then you should have written it down." She looked him up and down, slow and deliberate. "You're slouching again."

"I'm standing."

"You're standing like a question mark. Shoulders back. Chin up."

He pulled his shoulders back, and the knot between his blades complained loudly. "Happy?"

"Mm, not really. You look like you're about to fall asleep on your feet."

"Maybe I am."

"How late did you stay up last night?"

"Late."

"How late?"

"Late enough that I'm not answering that."

"That's exactly what someone who went to bed at three would say."

"Is that a guess, or do you have a source?"

"You have dark circles, Azusagawa. They're very obvious under the store lights."

"That's just the light."

"It's not the light."

He shrugged. "Fine. You're right. Thanks for noticing."

She blinked, as if she hadn't expected him to concede so easily, and then narrowed her eyes. "That was too easy. Are you planning something?"

"I'm planning to go home and sleep, which is why I'm telling you to hurry up with the favor."

"You're not getting out of it that way." She tapped the railing with one finger. "A drink. Cold, from the machine, not the cheap stuff. You owe me."

"That's not how favors work."

"It is when you forget about them."

He glanced at the vending machine by the door. It hummed, lit up like a small shrine. Behind him, the store clerk was stacking boxes of instant noodles, and somewhere down the road a car door slammed.

"Fine," he said. "One drink."

"Two."

"One, and I'll think about the second."

"That's not a real answer."

"It's the only one you're getting until I remember what I agreed to."

Rio huffed and marched toward the machine. She fed in coins with more force than necessary and jabbed the button for the lemon tea. The can dropped with a clatter. She bent to retrieve it, then held it out to him at arm's length without looking at him.

"Here. Drink it. Your posture's going to get worse if you keep wilting like that."

"You're really committed to the posture thing."

"Somebody has to be."

He cracked the can open, and the sharp citrus smell rose up with the cool air. He took a long sip. It helped more than he expected.

"Okay," he said. "Now I remember one thing."

"What?"

"You still haven't said what the favor is."

She went very still, then gave a short, sharp laugh. "You really are impossible."

"I've been told."

"Go home, Azusagawa. Sleep. Stand up straight tomorrow."

"Yes, ma'am."

She turned away, but paused at the corner, one hand on her bag strap. "And don't forget the second drink."

"I'll think about it."

"That's not a real answer!"

He raised his can in a lazy salute as she walked off down the street. The night air felt colder now that she was gone. He stood there a moment longer, rolling the can between his palms, and then started toward home, trying very hard to stand up straight.
</drafts>

<drafts source="draft p02">
Scene prompt: Mai corners Sakuta on the rooftop during lunch and asks him to rate her new haircut as if it were a formal exam. He tries to dodge with flattery that she immediately pokes holes in, and the exchange escalates into a contest of who can be more unbothered. Told from Sakuta's point of view.

The rooftop door clanged shut behind him, and Mai was already standing by the railing with her lunch box balanced on one palm, as if she'd been waiting there since the bell.

"Sakuta. You're late."

"I'm exactly on time. You're early."

"Fine. Sit."

He sat on the concrete step and unwrapped his onigiri. Mai didn't sit. She turned to face him, slowly, the way a teacher turns to the board before announcing a surprise quiz.

Her hair was shorter. Not dramatically. The ends had been cut to just above her shoulders, and the layers framed her face in a way he hadn't seen before. It suited her. He noticed that immediately, and then noticed that she knew he'd noticed.

"Rate it," she said.

"Rate what?"

"My hair. Out of a hundred. Justify your score. You have ten minutes, and this is a formal examination."

"Since when is a haircut an exam?"

"Since I said so. Begin."

He chewed slowly, buying time. "It's, uh. Really good. Very clean. It makes you look, like, more mature. Like a person who's got her life together."

"Mm." Mai tapped her chopsticks against her lunch box. "So you're saying I didn't have my life together before."

"That's not what I—"

"You said *more* mature. The comparison implies a baseline. You're flunking the first question."

"Okay, it's a good cut. Honestly. It looks great."

"Vague. Ninety-two percent of your answers are vague. Go on."

"You look like a model on a magazine cover, is what I'm trying to say."

"Hm. Then why did you look at the sky when you said it?"

He had, in fact, looked at the sky. He'd thought he was being subtle.

"The sky was interesting."

"You're a terrible liar, Sakuta. Points off for that."

"I'm not lying, I'm just not making a big deal of it. That's the thing. I'm acting unbothered."

"Unbothered." She repeated the word the way she might repeat a diagnosis. "Then let's see who's more unbothered. Right now. Whoever flinches first loses."

"What does the loser get?"

"The winner decides."

"That's not fair."

"Life isn't fair. Ready?"

He shrugged and picked up his tea. "Sure. I don't care."

Mai didn't blink. She didn't even reach up to touch her hair, which was a small miracle in itself, because he knew she'd been wanting to since she came out the door.

"Neither do I," she said.

They sat there. A breeze swept across the roof and lifted a few strands of her new cut. She let them fall back without a word. Sakuta stared at a crow on the fence and tried to remember what he'd been planning to say before lunch, and came up empty.

"You're blinking a lot," Mai observed.

"It's windy."

"It isn't."

"Then I'm just tired."

"You're tired of losing."

"I'm not losing. You're losing. You're pretending you didn't ask for a rating because you wanted one."

Her eyebrow twitched. Just once.

"I did not want one."

"Then why'd you ask?"

"To see if you'd lie to me." She stood up, brushing invisible dust from her skirt. "Which you did. Two points."

"Two points? Out of what?"

"Out of the exam. You failed. Please write your name on the back of your paper."

"I didn't get a paper."

"Then you're not even in the class," she said, and turned on her heel toward the door.

He waited until she was almost there, then said, to the crow, "Looks good, though."

The door stopped halfway closing. Mai's shoulders stiffened.

"You've lost," he said.

"I haven't."

"You stopped."

"I was checking the time."

"Your phone's in your bag."

The door slammed. Sakuta grinned at the crow and finished his onigiri. He had no idea what the winner got, but he figured he had a pretty good guess.
</drafts>

<drafts source="draft p03">
Scene prompt: Sakuta walks Kaede home from the station on a quiet evening and notices she has started carrying her own key without being asked. He thinks about how small that change is and how much he missed it while he was busy. Told from Sakuta's point of view.

The train was late, so the platform had mostly emptied by the time Sakuta came through the ticket gates. He spotted Kaede right away, standing by the pillar near the exit with her bag hugged to her chest. She'd gotten her hair cut since the last time he'd looked closely, and it made her look older than her age.

"You came," he said.

"You said you'd be here at six." She frowned. "It's six-oh-four."

"That's still on time, by my standards."

She didn't argue. She fell in beside him as they walked out past the bus rotary, and they both kept their eyes on the sidewalk the way they always did. The evening air had gone cool. Somewhere a convenience store chime sounded, then faded.

It took a few minutes before he noticed the keys.

They jingled against her palm when she shifted her bag, a small ring with a plastic cat charm. Her own key, on her own ring. She wasn't holding his, and she wasn't waiting for him to unlock the door. She had it ready in her hand, the way someone does when they've been doing something for a while without thinking about it.

Sakuta looked at them for a long time. Long enough that Kaede noticed.

"What?"

"Nothing."

"You're staring at my keys."

"They're nice keys."

"They're *keys*, Onii-chan."

He laughed, and she tried to hide a smile by looking away.

He thought about the last few months. The counselor's visits. The phone calls with his father, the arithmetic of the rent, the shifts at the restaurant that never quite added up. He had been so busy keeping the apartment standing that he hadn't noticed the small things moving underneath it. Kaede had carried a key to the building before. But she'd always handed it to him at the door, as if the lock were something to be delegated. Now she had it on her own ring, and she had put it there herself.

It was such a small thing. Nobody would write about it. A kid carrying her own key.

But he had waited a year for small things like this, and he had almost missed it.

"Did you have to think about it?" he asked. "Before you came out."

Kaede's steps slowed a little. "A bit."

"Okay."

"I didn't put my shoes on for almost twenty minutes," she said quietly. "Then I did."

"You did," he agreed.

She didn't say anything else. Neither did he. They walked past the closed bakery, the bicycle rack, the park where the swings creaked in the wind. The street lights buzzed on one by one.

At the corner, she stopped and waited for him to catch up, which was something she used to do without being asked, and then stopped doing, and now did again.

"Your hand's cold," she said, though she didn't move away when he took her other one.

"It's October."

"It's not October. It's December."

"Right. Then I'm just weak."

"You're always weak," she said, and squeezed his fingers.

When they reached the building, she took out her key without looking at him. She turned it in the lock, pushed the door open, and held it for him, the way she'd never done before.

"Come on," she said. "It's cold."

Sakuta followed her inside, and for once he didn't think about anything else at all.
</drafts>

<tells source="what gave the drafts away, according to a judge who told them from the author">
- p01 (sure 4 of 5): Version A is a clean, self-contained scene with a convenience-store setting and tidy back-and-forth, but its rhythm and dialogue patterns ("Then you can pay me back." / "That's not a real answer!") lean more polished and sitcom-like. Version B has the series' hallmark rapid, slightly jokey banter and abrupt cuts ("Augh! Such a waste!"), plus the characteristic sexual teasing and flat, underplayed narration of ordinary logistics, such as "That might be more valuable."
- p01 (sure 4 of 5): B's prose is smooth and self-contained, with a neat arc and a closing lyrical image ("trying very hard to stand up straight"). The reference author moves through dialogue fast with little scene-setting, and A's clipped exchanges ("Uh, Futaba? You still there?") and abrupt jumps match that rhythm. B leans on descriptive atmosphere ("The convenience store's fluorescent light buzzed over the parking lot"), which the reference rarely does.
- p01 (sure 4 of 5): Version A is a clean, tightly-paced scene with no obvious author fingerprints, but the reference author's style is full of quick comedic banter with sharp, teasing rhythm and a playful, slightly bawdy edge. Version A's dialogue is more polite and expository ("That's not how favors work."), while Version B has the same snappy insult-and-retort volleys ("You're a rascal and always will be.") and the deadpan sexual teasing that matches the reference. Version A's ending is also more lyrical and closed ("trying very hard to stand up straight"), which reads less like the reference's abrupt, joke-driven endings.
- p01 (sure 4 of 5): B is smoothly sustained and self-contained, with a stylized opening ("The convenience store's fluorescent light buzzed over the parking lot") and extended description of setting and mood that the reference never uses. The reference's dialogue is quicker and more clipped, with scene-setting kept minimal; B's scene-setting and tidy rhythm, like "He raised his can in a lazy salute," are closer to an imitator's polish. A's quick, bantering exchanges and abrupt chapter-like beats ("You're a rascal and always will be.") match the reference's voice more closely.
- p02 (sure 4 of 5): A's dialogue is built around a tidy contest with formal framing ("Rate it," "formal examination," "Points off for that") and a neat punchline, while B's narration and banter stay looser and more digressive, with lines like "Very feminine." and a sly, offhand ending. A's rhythm is more polished and scripted, e.g. "Two points." / "Out of the exam. You failed."
[line matching the book: 71 words redacted]
[line matching the book: 108 words redacted]
[line matching the book: 85 words redacted]
[line matching the book: 78 words redacted]
- p03 (sure 4 of 5): B drifts into a quiet, lyrical, sentimental register with abstract reflection ("he had waited a year for small things like this") and a tidy closing line ("for once he didn't think about anything else at all"). The reference is lighter and more banter-driven, with dialogue carrying the scene and sarcastic quips, which A matches ("Oh, be quiet," she said.).
- p03 (sure 4 of 5): A's ending is a quiet, understated domestic moment, but B shifts into a sudden italicized-style monologue of unsettling sincerity ("Good-bye, Sakuta.") and a sleeping-pills twist with heavy over-dramatization, unlike the reference's restrained, banter-driven style. Its overt sentimental speechifying ("I enjoyed these last few weeks.") reads as an imitation's melodrama rather than the reference's playful, lightly wry dialogue.
[line matching the book: 72 words redacted]
</tells>

<dialogue source="spoken lines, side by side">
In the reference:
- Men must be prepared for anything,
- I’m outta here, Kaede!
- Uh, okay. Bye.
- What’s wrong?
- You’re not Mommy!
- Are you lost?
- Mommy’s not here.
- So you’re lost.
- Mommy’s lost.
- A valid interpretation.
- Now, now, don’t cry,
- I’ll help you find your mom.
- You will?
- Yeah.
- Just come with me.
- Die, pedo creep!
- Aughhh!
- Now’s your chance! Run for it!
- Huh? Why?
- It’s obvious! Come on!
- Before this pedo creep stands up!
- I’m not a pedo creep!
[line matching the book: 8 words redacted]
- Huh?
- You’re really not a pedo creep?
- I’m into older women.
- So you are a creep?!
[line matching the book: 16 words redacted]
[line matching the book: 9 words redacted]
- Mommy’s lost,

In the drafts:
- You're late,
- My shift ended on time.
- Then you're slow getting out the door.
- I was restocking the onigiri. Somebody has to.
- Good. Then you can pay me back.
- For what?
- The favor.
- What favor?
- The one you agreed to.
- When?
- You know when.
- sure
- I'm going to need more than 'you know when,' Futaba.
- Then you should have written it down.
- You're slouching again.
- I'm standing.
- You're standing like a question mark. Shoulders back. Chin up.
- Happy?
- Mm, not really. You look like you're about to fall asleep on your feet.
- Maybe I am.
- How late did you stay up last night?
- Late.
- How late?
- Late enough that I'm not answering that.
- That's exactly what someone who went to bed at three would say.
- Is that a guess, or do you have a source?
- You have dark circles, Azusagawa. They're very obvious under the store lights.
- That's just the light.
- It's not the light.
- Fine. You're right. Thanks for noticing.
</dialogue>

<task>
Find what separates these drafts from the author. Faults that recur across scenes matter most; ignore what the writer already does well.

Propose 1 to 3 edits, each to a single item. "set" adds or replaces an item (an inherited item is replaced in this profile only); "off" switches an inherited item off; "remove" deletes this profile's own entry.

A fault may be something the drafts lack: then quote the author's passage where it shows, instead of a draft.

Return only JSON: {"question": null, "faults": [{"what": "...", "scenes": ["p01"], "quote": "exact words from a draft, or from the author's passage for something the drafts lack"}], "edits": [{"op": "set", "name": "lower-case-name", "text": "...", "near_task": false, "priority": 0, "examples": [], "why": "...", "note": "..."}]}
</task>

## reply

{"question": null, "faults": [{"what": "Drafts close on a tidy, lyrical or neatly punchlined last line that resolves the scene, and narrate the feeling of the moment. The author's scenes stop on a flat, unresolved line of dialogue or a deadpan tag, with no summing-up.", "scenes": ["p01", "p02", "p03"], "quote": "and for once he didn't think about anything else at all."}, {"what": "Drafts use stylized, atmospheric scene-setting openers and extended mood description. The author opens fast in dialogue or on a plain action, with minimal setting.", "scenes": ["p01", "p03"], "quote": "The convenience store's fluorescent light buzzed over the parking lot, and the glass doors slid open with a sigh every time someone walked out."}, {"what": "Drafts explain the emotional meaning of a beat in narration, after the dialogue has already carried it. The author lets a flat logistical line or a joke stand without commentary.", "scenes": ["p03", "p01"], "quote": "But he had waited a year for small things like this, and he had almost missed it."}], "edits": [{"op": "set", "name": "end-on-a-flat-line", "text": "End the scene on a short, flat line of dialogue or a blunt logistical action. Do not add a closing image, a summarising sentence, or a reflection on what the moment meant. Stop when the joke or question has landed.", "near_task": false, "priority": 0, "examples": [], "why": "Drafts p01, p02 and p03 all close on tidy lyrical or neatly punchlined final lines, unlike the author's abrupt stopping points.", "note": "Applies across scenes; the author ends on dialogue like 'You'd better be.' rather than on a resolved image."}]}

