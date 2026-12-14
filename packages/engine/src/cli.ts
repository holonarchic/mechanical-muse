#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parse } from 'yaml'
import { REPO_ROOT, renderIssues, lintProject } from '../../core/src/index.ts'
import { type HostFactory, apiKeys, budgetFor, hostFactory, modelOverride } from './app.ts'
import { loadExperiment, makePairs, runExperiment, scorePairs } from './experiment.ts'
import { Reader } from './inference.ts'
import { Library } from './library.ts'
import { type Edit, parseItem, toRaw, type Item } from './profiles.ts'
import { behaviourReport } from './behaviour.ts'
import { listPackets, readPacket } from './run.ts'
import { startServer } from './server.ts'
import { Trainer, optimize } from './training.ts'
import { World, renderChange } from './world.ts'

const HELP = `muse: Mechanical Muse (SPEC.md v1.1)

Usage: muse [--workspace <dir>] <command> [args]      (default workspace: workspace/ in the repo)
PAID commands call DeepSeek and need --spend; they draw from the one overall budget.
--model=claude-haiku-5-5 (or MUSE_MODEL in .env) runs every agent on that model instead: a cheap
stand-in for development and plumbing checks. Claude models need ANTHROPIC_API_KEY in .env.

Library
  profiles | references | works            list them
  profile <ref>                            the resolved profile: chain, settings, items and where each comes from
  profile new <name> [--parents=a,b] [--reference=r]
  profile copy <from> <to>
  profile set <ref> <item> --text="..." [--near-task] [--priority=n] [--for=writer,planner]
  profile off|remove <ref> <item>          switch an inherited item off | delete this profile's own entry
  profile parents <ref> <a,b>              later parents override earlier ones
  profile reference <ref> <name>
  profile setting <ref> <path> <value>     e.g. training.scenes 3, referenceForWriter passages
  profile undo|history <ref>
  reference add <name> <file> [--guideline] [--exclude=1,2]
  work new <name> [--parents=a,b]
  archive profiles|references|works <name>
  (a work's own profile is the ref works/<name>)

Training (SPEC §8)
  train show <ref> [round]
  train prompt <ref> "<text>"             write a scene prompt by hand
  train prompts <ref>                     PAID: the scene-setter makes practice prompts
  train round <ref> [--auto]              PAID: start a round (steered), or run a whole automatic round
  train comment <ref> <round> <scene> "<highlighted text>" "<comment>"
  train propose <ref> <round>             PAID: the evaluator turns comments into edits
  train answer <ref> <round> "<text>"     PAID: answer its question
  train approve <ref> <round> [--only=a,b]   PAID: approve edits; the writer redoes the scenes
  train pick <ref> <round> <scene> A|B    your blind choice
  train compare <ref> <round>             PAID: the comparer decides (automatic)
  train discard <ref> <round>
  train auto <ref> [--rounds=5]           PAID: automatic training until two rounds in a row win nothing
  train prune <ref> [--auto]              PAID: test each own item by taking it out
  optimize <ref> [--rounds=6] [--budget=0.5] [--patience=2]   PAID: Optimize on demand (SPEC §8): untested items first, then edit rounds

World & style (SPEC §6)
  start <work> --note="..." [--from-reference]          PAID: the curator proposes the outline, first act and starting state
  world <work> "<note>" [--scene=chNN/sMM --selection="..."]   PAID: the curator proposes changes
  changes <work> [id]                     pending changes, as diffs
  accept <work> <id> [--parts=1,2] [--spend]   accept; with --spend, scenes that mention what changed are checked again
  reject <work> <id> [--parts=1,2]
  undo <work>                             undo the last accepted change (curator, record keeper or yours)

Story (SPEC §5)
  read <work>                             print the story
  continue <work> [--direction="..."] [--new-chapter]     PAID: write the next scene (streams)
  retry <work> <scene>                    PAID: another take
  keep <work> <scene> <take>              PAID: keep a take; the record keeper updates the state and flags contradictions
  chapter <work> [--scenes=n] [--direction="..."] [--accept-acts]   PAID: the outline's next chapter (or n scenes), unattended
  lint <work>

GOAL.md test
  experiment <name> [--runs=1] [--from=1] PAID: unattended runs of experiments/<name>.yml
  pairs <name> [--count=10]               blind pairs from the finished runs, and their key
  score <name> <answers-file>             score the blind pairs against the pass bar

Other
  packets <ref|works/name> [--training] | packet <ref> <file> [--full]
  behaviour <works/name> [--training]     the behaviour sheet: calls, inputs, tools, retries, writer output (docs/POST-MORTEM.md)
  budget [dollars] [--warn-at=0.8] | budget prices <model> <input> <cached> <output>   ($ per million tokens)
  serve [--port=4321] [--spend]           the app, on this computer only
`

function fail(msg: string): never {
  process.stderr.write(msg + '\n')
  process.exit(2)
}

const out = (s: string) => void process.stdout.write(s.endsWith('\n') ? s : s + '\n')
const log = (line: string) => void process.stderr.write(line + '\n')

async function main(argv: string[]) {
  const args = [...argv]
  let workspace = join(REPO_ROOT, 'workspace')
  const flags = new Map<string, string | true>()
  const pos: string[] = []
  while (args.length) {
    const a = args.shift()!
    if (a === '--workspace') workspace = resolve(args.shift() ?? fail('--workspace needs a directory'))
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=')
      flags.set(eq === -1 ? a.slice(2) : a.slice(2, eq), eq === -1 ? true : a.slice(eq + 1))
    } else pos.push(a)
  }
  const flag = (k: string) => (typeof flags.get(k) === 'string' ? (flags.get(k) as string) : undefined)
  const [cmd, sub, ...rest] = pos
  if (!cmd || cmd === 'help' || flags.has('help')) return out(HELP)
  const lib = new Library(workspace)
  lib.ensure()
  const need = (v: string | undefined, what: string) => v ?? fail(`Missing ${what}. See: muse help`)
  const host = (): HostFactory => {
    const keys = apiKeys()
    return hostFactory(workspace, { apiKey: keys.deepseek, anthropicKey: keys.anthropic, model: flag('model') ?? modelOverride() })
  }
  const paid = (): HostFactory => {
    if (flags.get('spend') !== true) fail('This calls a paid model and costs credits. Add --spend to confirm.')
    budgetFor(workspace).check()
    return host()
  }
  const trainer = (ref: string) => {
    const make = paid()
    return new Trainer(lib, ref, make(lib.resolve(ref).settings, log))
  }
  const freeTrainer = (ref: string) => new Trainer(lib, ref, { client: undefined as never, log })

  switch (cmd) {
    case 'profiles':
      return out(lib.profiles().join('\n'))
    case 'references':
      return out(lib.references().join('\n') || 'None yet.')
    case 'works':
      return out(lib.works().join('\n') || 'None yet.')

    case 'profile': {
      if (sub === 'new') {
        const parents = flag('parents')?.split(',')
        lib.createProfile(need(rest[0], 'name'), { parents, reference: flag('reference') })
        return out(`Created profile ${rest[0]}`)
      }
      if (sub === 'copy') {
        lib.duplicateProfile(need(rest[0], 'source'), need(rest[1], 'new name'))
        return out(`Copied ${rest[0]} to ${rest[1]}`)
      }
      const ref = need(sub === undefined ? undefined : ['set', 'off', 'remove', 'parents', 'reference', 'setting', 'undo', 'history'].includes(sub) ? rest[0] : sub, 'profile')
      if (sub === 'set') {
        const name = need(rest[1], 'item name')
        const item: Partial<Item> = { text: need(flag('text'), '--text'), nearTask: flags.get('near-task') === true, priority: Number(flag('priority') ?? 0), ...(flag('for') ? { for: flag('for')!.split(',') as Item['for'] } : {}) }
        lib.editProfile(ref, [{ op: 'set', name, item: parseItem(name, toRaw(item)) as Item }], `set ${name}`)
        return out(`Set ${name} in ${ref}`)
      }
      if (sub === 'off' || sub === 'remove') {
        lib.editProfile(ref, [{ op: sub, name: need(rest[1], 'item name') } as Edit], `${sub} ${rest[1]}`)
        return out(`${sub === 'off' ? 'Switched off' : 'Removed'} ${rest[1]} in ${ref}`)
      }
      if (sub === 'parents') {
        lib.updateProfile(ref, { parents: need(rest[1], 'parents').split(',').filter(Boolean) }, `parents: ${rest[1]}`)
        return out(`Parents of ${ref}: ${rest[1]}`)
      }
      if (sub === 'reference') {
        lib.updateProfile(ref, { reference: need(rest[1], 'reference') }, `reference: ${rest[1]}`)
        return out(`Reference of ${ref}: ${rest[1]}`)
      }
      if (sub === 'setting') {
        const path = need(rest[1], 'setting path').split('.')
        const value: unknown = parse(need(rest[2], 'value'))
        const settings = structuredClone(lib.loadProfile(ref).settings)
        let at: Record<string, unknown> = settings
        for (const k of path.slice(0, -1)) at = (at[k] ??= {}) as Record<string, unknown>
        at[path.at(-1)!] = value
        lib.updateProfile(ref, { settings }, `setting ${rest[1]} = ${rest[2]}`)
        return out(`Set ${rest[1]} in ${ref}`)
      }
      if (sub === 'undo') return out(`Undid: ${lib.undo(ref)}`)
      if (sub === 'history') return out(lib.history(ref).map((h) => `${h.at}  ${h.what}`).join('\n') || 'No changes yet.')
      const ctx = lib.resolve(ref)
      out(`${ref}\n  inherits, nearest first: ${ctx.chain.slice(1).join(' → ') || 'nothing'}\n  reference: ${ctx.reference ?? 'none'} (writer sees: ${ctx.settings.referenceForWriter})\n\nItems, most important first:`)
      for (const i of ctx.items) out(`- ${i.name}  [${i.fixed ? 'fixed' : `from ${i.from}${i.replaces.length ? `, replaces ${i.replaces.join(', ')}` : ''}`}; for ${i.for.join(', ')}${i.nearTask ? '; next to the task' : ''}]\n    ${i.text.replace(/\n/g, '\n    ')}`)
      if (ctx.off.length) out(`\nSwitched off: ${ctx.off.map((o) => `${o.name} (by ${o.by})`).join(', ')}`)
      if (flags.has('settings')) out(`\nSettings:\n${JSON.stringify(ctx.settings, null, 2)}`)
      return
    }

    case 'reference': {
      if (sub !== 'add') fail('reference add <name> <file> [--guideline] [--exclude=1]')
      const exclude = flag('exclude')?.split(',').map(Number)
      const r = lib.addReference(need(rest[0], 'name'), readFileSync(resolve(need(rest[1], 'file')), 'utf8'), { kind: flags.has('guideline') ? 'guideline' : 'text', exclude })
      return out(`Added ${r.name}: ${r.chapters.length} chapter(s)${r.exclude.length ? `; left out of training: ${r.exclude.join(', ')}` : ''}`)
    }
    case 'work': {
      if (sub !== 'new') fail('work new <name> [--parents=a,b]')
      lib.createWork(need(rest[0], 'name'), { parents: flag('parents')?.split(',') })
      return out(`Created work ${rest[0]}; its profile is works/${rest[0]}`)
    }
    case 'archive':
      return out(`Archived to ${lib.archive(need(sub, 'kind') as 'profiles', need(rest[0], 'name'))}`)

    case 'train': {
      const ref = need(rest[0], 'profile')
      const n = Number(rest[1])
      if (sub === 'show') {
        const t = freeTrainer(ref)
        if (rest[1]) {
          const r = t.round(n)
          out(JSON.stringify({ ...r, shownFirst: r.state === 'done' ? r.shownFirst : '(hidden until decided)' }, null, 2))
          for (const id of r.scenes) {
            const blind = r.state === 'compare' && r.mode === 'steered'
            if (blind) {
              const a = r.shownFirst[id]
              out(`\n===== ${id} · A =====\n${t.draft(n, id, a)}\n\n===== ${id} · B =====\n${t.draft(n, id, a === 'before' ? 'after' : 'before')}`)
            } else out(`\n===== ${id} · before =====\n${t.draft(n, id, 'before')}${t.draft(n, id, 'after') ? `\n\n===== ${id} · after =====\n${t.draft(n, id, 'after')}` : ''}`)
          }
          return
        }
        const s = t.session()
        out(`Prompts:\n${s.prompts.map((p) => `  ${p.id} [${p.variation}] ${p.text}`).join('\n') || '  none'}`)
        out(`Rounds:\n${t.rounds().map((r) => `  ${r.n} ${r.mode} ${r.kind}: ${r.state}${r.result ? ` → ${r.result} (${r.why})` : ''}`).join('\n') || '  none'}`)
        return
      }
      if (sub === 'prompt') return out(JSON.stringify(freeTrainer(ref).addPrompt(need(rest[1], 'prompt text'))))
      if (sub === 'comment') return out(JSON.stringify(freeTrainer(ref).comment(n, { scene: need(rest[2], 'scene'), quote: rest[3] ?? '', text: need(rest[4], 'comment') }).comments))
      if (sub === 'pick') return out(JSON.stringify(freeTrainer(ref).pick(n, need(rest[2], 'scene'), need(rest[3], 'A or B') as 'A' | 'B')))
      if (sub === 'discard') return out(JSON.stringify(freeTrainer(ref).discard(n)))
      const t = trainer(ref)
      if (sub === 'prompts') return out(JSON.stringify(await t.makePrompts(), null, 2))
      if (sub === 'round') return out(JSON.stringify(flags.has('auto') ? await t.automaticRound() : await t.startRound('steered'), null, 2))
      if (sub === 'propose') return out(JSON.stringify(await t.propose(n), null, 2))
      if (sub === 'answer') return out(JSON.stringify(await t.answer(n, need(rest[2], 'answer')), null, 2))
      if (sub === 'approve') {
        const only = flag('only')?.split(',')
        const r = t.round(n)
        return out(JSON.stringify(await t.approve(n, only ? r.proposals.filter((e) => only.includes(e.name)) : undefined), null, 2))
      }
      if (sub === 'compare') return out(JSON.stringify(await t.compare(n), null, 2))
      if (sub === 'auto') return out(await t.train(Number(flag('rounds') ?? 5)))
      if (sub === 'prune') return out(JSON.stringify(await t.prune(flags.has('auto') ? 'automatic' : 'steered'), null, 2))
      return fail(`Unknown: train ${sub}`)
    }

    case 'read': {
      const r = new Reader(lib, need(sub, 'work'), { client: undefined as never, log })
      for (const c of r.chapters()) out(`\n# ${c.chapter}\n\n${c.scenes.map((s) => s.text).join('\n\n* * *\n\n')}`)
      for (const f of r.flags()) out(`FLAG ${f.scene}: ${f.what}`)
      return
    }
    case 'lint': {
      const issues = lintProject(lib.story(need(sub, 'work')))
      out(renderIssues(issues))
      if (issues.some((i) => i.severity === 'error')) process.exitCode = 1
      return
    }
    case 'changes':
    case 'reject':
    case 'undo': {
      const w = new World(lib, need(sub, 'work'))
      if (cmd === 'undo') return out(`Undid ${w.undo()}`)
      if (cmd === 'reject') {
        w.reject(need(rest[0], 'change id'), flag('parts')?.split(',').map(Number))
        return out(`Rejected ${rest[0]}`)
      }
      if (rest[0]) return out(renderChange(w.change(rest[0])))
      return out(w.pending().map(renderChange).join('\n\n---\n\n') || 'Nothing is waiting.')
    }
    case 'accept': {
      const work = need(sub, 'work')
      const host = flags.get('spend') === true ? paid()(lib.resolve(`works/${work}`).settings, log) : { client: undefined as never, log }
      const r = new Reader(lib, work, host)
      const files = r.accept(need(rest[0], 'change id'), flag('parts')?.split(',').map(Number))
      await r.background
      return out(`Accepted ${rest[0]}${files.length ? `: ${files.join(', ')}` : ''}${r.flags().length ? `\n${r.flags().map((f) => `FLAG ${f.scene}: ${f.what}`).join('\n')}` : ''}`)
    }
    case 'optimize': {
      const ref = need(sub, 'profile or works/<name>')
      const t = trainer(ref)
      const r = await optimize(t, { maxRounds: flag('rounds') ? Number(flag('rounds')) : undefined, budget: flag('budget') ? Number(flag('budget')) : undefined, patience: flag('patience') ? Number(flag('patience')) : undefined })
      return out(`${r.rounds.map((q) => `round ${q.n} (${q.kind}): ${q.tried} → ${q.result} (${q.why})`).join('\n')}\nStopped: ${r.stopped}; spent $${r.spent.toFixed(4)}`)
    }
    case 'experiment':
    case 'pairs':
    case 'score': {
      const name = need(sub, 'experiment name')
      const x = loadExperiment(join(REPO_ROOT, 'experiments', `${name}.yml`))
      if (cmd === 'pairs') {
        const p = makePairs(lib, x, Number(flag('count') ?? 10))
        return out(`Pairs: ${p.pairs}\nKey (do not open before scoring): ${p.key}`)
      }
      if (cmd === 'score') return out(scorePairs(lib, x, need(rest[0], 'answers file')))
      const make = paid()
      const from = Number(flag('from') ?? 1)
      for (let n = from; n < from + Number(flag('runs') ?? 1); n++) {
        budgetFor(workspace).check()
        const r = await runExperiment(lib, make, x, n, log)
        out(`Run ${n}: ${r.scenes.length} scenes, ${r.words} words (${(r.lengthOff * 100).toFixed(0)}% off ${r.benchmarkWords}), longest shared run ${r.longestSharedRun.words} words, ${r.flags} flag(s), $${r.spent.toFixed(4)}`)
      }
      return
    }
    case 'start':
    case 'world':
    case 'continue':
    case 'retry':
    case 'keep':
    case 'chapter': {
      const work = need(sub, 'work')
      const host = paid()(lib.resolve(`works/${work}`).settings, log)
      const r = new Reader(lib, work, host)
      if (cmd === 'start' || cmd === 'world') {
        const change =
          cmd === 'start'
            ? await r.ask({ note: need(flag('note'), '--note'), start: true, wholeReference: flags.has('from-reference') })
            : await r.ask({ note: need(rest[0], 'note'), ...(flag('selection') ? { selection: { scene: need(flag('scene'), '--scene'), text: flag('selection')! } } : {}) })
        return out(`${renderChange(change)}\n\nAccept with: muse accept ${work} ${change.id} [--parts=1,2]`)
      }
      const stream = (piece: string) => void process.stdout.write(piece)
      if (cmd === 'continue') {
        const { scene, take } = await r.continue({ direction: flag('direction'), newChapter: flags.has('new-chapter'), onText: stream })
        return out(`\n\n[${scene}, take ${take.n}] Keep it with: muse keep ${work} ${scene} ${take.n} --spend`)
      }
      if (cmd === 'retry') {
        const take = await r.retry(need(rest[0], 'scene'), { onText: stream })
        return out(`\n\n[take ${take.n}]`)
      }
      if (cmd === 'keep') {
        r.keep(need(rest[0], 'scene'), Number(need(rest[1], 'take')))
        await r.background
        return out(`Kept. ${r.flags().filter((f) => f.scene === rest[0]).map((f) => `FLAG: ${f.what}`).join('\n')}`)
      }
      const done = await r.writeChapter({ scenes: flag('scenes') ? Number(flag('scenes')) : undefined, direction: flag('direction'), newChapter: flags.has('new-chapter'), acceptActs: flags.has('accept-acts') })
      return out(`Wrote ${done.join(', ') || 'nothing'}${r.world.pending().length ? `\nWaiting for you: ${r.world.pending().map((c) => c.id).join(', ')} (muse changes ${work})` : ''}`)
    }

    case 'behaviour': {
      const ref = need(sub, 'owner')
      const work = ref.match(/^works\/(.+)$/)?.[1]
      return out(behaviourReport(work && !flags.has('training') ? join(lib.workDir(work), 'log') : join(lib.profileDir(ref), 'training'), `${ref}: behaviour`))
    }

    case 'packets':
    case 'packet': {
      const ref = need(sub, 'owner')
      const work = ref.match(/^works\/(.+)$/)?.[1]
      const dir = work && !flags.has('training') ? join(lib.workDir(work), 'log') : join(lib.profileDir(ref), 'training')
      if (cmd === 'packets') return out(listPackets(dir).map((p) => `${p.file}  ${p.agent} · ${p.label} · ~${p.tokens} tokens · ${p.result}${p.omitted ? ` · ${p.omitted} left out` : ''}`).join('\n') || 'No packets yet.')
      const p = readPacket(dir, need(rest[0], 'file'))
      out(`${p.agent} · ${p.label} · ~${p.tokens} of ${p.limit} tokens · ${p.model} (${p.effort}) · ${p.result}\nIncluded:\n${p.included.map((i) => `  ${String(i.tokens).padStart(6)} ${i.where.padEnd(6)} ${i.source}`).join('\n')}${p.omitted.length ? `\nLeft out:\n${p.omitted.map((o) => `  ${o.source}: ${o.why}`).join('\n')}` : ''}`)
      if (flags.has('full')) out(p.messages.map((m) => `\n===== ${m.role.toUpperCase()} =====\n${m.content}`).join('\n') + `\n\n===== REPLY =====\n${p.reply ?? ''}`)
      return
    }

    case 'budget': {
      const b = budgetFor(workspace, log)
      if (sub === 'prices') {
        b.setPrices(need(rest[0], 'model'), { input: Number(rest[1]), cached: Number(rest[2]), output: Number(rest[3]) })
      } else if (sub !== undefined) b.setLimit(Number(sub))
      if (flag('warn-at')) b.setWarnAt(Number(flag('warn-at')))
      const s = b.state()
      return out(`Budget: $${s.spent.toFixed(4)} of $${s.limit.toFixed(2)} spent in ${s.calls} call(s); warns at ${Math.round(s.warnAt * 100)}%.\nPrices ($/M tokens): ${Object.entries(s.prices).map(([m, p]) => `${m} in ${p.input} / cached ${p.cached} / out ${p.output}`).join('; ')}`)
    }

    case 'serve': {
      const factory = flags.get('spend') === true ? host() : undefined
      const s = await startServer(lib, { port: Number(flag('port') ?? 4321), hostFactory: factory, log })
      out(`Mechanical Muse is at ${s.url}${factory ? '' : '  (paid actions are off; restart with --spend to allow them)'}`)
      return
    }
    default:
      fail(`Unknown command "${cmd}".\n\n${HELP}`)
  }
}

main(process.argv.slice(2)).catch((e) => fail(e instanceof Error ? e.message : String(e)))
