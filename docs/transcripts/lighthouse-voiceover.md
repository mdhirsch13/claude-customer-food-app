# Record Lighthouse and VoiceOver checks

_2026-12-08 19:33 to 2026-12-08 22:17 UTC_

**Maxwell** (quoted by the coordinator):

> Fix code and docs, small PRs
>
> For Medium (5): Set GitHub's noreply address now and  rewrite commits to remove my personal email before the repo goes public.
>
> For Low (2): add basic security headers.
>
> Low (5): Let's deal with this after (small CC form). We have a few other items to address with regards to the initial figma designs.
>
> Spec analysis
> 10 - Let's address this
>
> 1, 4, - Let's address this. Make it a small dropdown with the share icon and share for now
>
> 13 M5 - Let's open a thread on this, I'll post screenshots of lighthouse from the latest on Main (last time, both mobile and desktop received 100)
>
> 11 - Let's address this.
>
> 1 - Let's address this.
>
> For what's built differently from the SPEC body, let's examine which solution is the more optimal paradigm.
>
> Let's add what we have built to the SPEC if it's not there yet.

_Coordinator note:_

> From Maxwell's reply to the codebase review (attached), item "13 M5": the SPEC's M5 acceptance criteria call for a manual VoiceOver pass and a Lighthouse accessibility score of 95 or more, and neither is recorded. The review doc is [private review doc link]. Maxwell will post Lighthouse screenshots from the latest main in this thread. Last time, mobile and desktop both scored 100. Lighthouse can't run in the cloud, so use his screenshots. When they arrive, read them, flag anything below target, and record the results in the repo (SPEC M5 acceptance and/or README) in a small PR on mdhirsch13/claude-customer-food-app. Ask him how he wants the VoiceOver pass recorded, or for a short checklist he can run. Another thread is making SPEC/doc edits right now, so keep this PR narrow to avoid conflicts.

_Message from another session:_

> Record Lighthouse and VoiceOver checks

_Checklist:_

```
Record Lighthouse and VoiceOver checks

✱ Read the SPEC's M5 acceptance criteria
○ Read Maxwell's Lighthouse screenshots
○ Draft a VoiceOver checklist
○ Open a small PR recording the results
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`memory_list`

```
{
 "include_preview": true,
 "path_prefix": "/channel_private/"
}
```

<details><summary>result</summary>

```
/channel_private/MEMORY.md  (587 bytes, updated 2026-12-08T15:52:00.142376+00:00)
  Project memory index
/channel_private/ai-photos.md  (3691 bytes, updated 2026-12-08T15:33:01.252901+00:00)
  Status of the AI-generated images PR, the carousel category rule, paused e2e fla…
/channel_private/perf-pass.md  (4644 bytes, updated 2026-12-08T07:41:49.780595+00:00)
  Plan and status of the post-M5 perf P … [569 more chars]
```

</details>

`Bash`

```
cd /home/user && ls; [ -d claude-customer-food-app ] || git clone -q https://github.com/mdhirsch13/claude-customer-food-app; cd claude-customer-food-app && git log --oneline -3 && ls && grep -n -i -E "voiceover|lighthouse|M5" docs/SPEC.md README.md | head -40
```

<details><summary>result</summary>

```
claude-customer-food-app
8145fe1 Merge pull request #26 from mdhirsch13/feature/ai-photos
986fc2f fix(menu): flag fish in the Caesar and tree nuts in the pesto
27c3628 docs: describe versioned photo URLs and automatic reseeding
Designs
README.md
apps
docs
eslint.config.js
package-lock.json
package.json
packages
tsconfig.base.json
README.md:62:Lighthouse's best-practices check "Page has valid sourc … [8484 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 585,600p docs/SPEC.md && grep -rn "path:" apps/web/src --include=*.tsx | grep -v test | head -30
```

<details><summary>result</summary>

```
| Adding from a second restaurant | D1 confirm dialog |

---

## 9. Accessibility

Target: **WCAG 2.2 AA**, checked with axe in Playwright tests and a manual VoiceOver (iOS) + keyboard pass at the end of each UI milestone.

- **Tap targets:** every interactive element has a hit area of at least **44×44 CSS px** (above the 24px AA minimum, in line with Apple's guideline). Small visuals ("+" 32px, s … [2811 more chars]
```

</details>

`Bash`

```
mkdir -p /mnt/project-files/m5-a11y && cat > /mnt/project-files/m5-a11y/voiceover-checklist.md <<'EOF'
# VoiceOver pass (iOS Safari), M5

About 15 minutes on an iPhone. Turn on VoiceOver in Settings > Accessibility > VoiceOver (or triple-click the side button if the shortcut is set). Swipe right/left moves between items, double-tap activates, and the rotor (two-finger twist) set to Headings jumps between headings.

Reply with the number and pass or fail for each item, plus a note on anything that sounded wrong.

## Home
1. On load, VoiceOver reads the page title and the screen's heading.
2. Me … [1743 more chars]
```

<details><summary>result</summary>

```
ok
```

</details>

_Checklist:_

```
Record Lighthouse and VoiceOver checks

✓ Read the SPEC's M5 acceptance criteria
○ Read Maxwell's Lighthouse screenshots
✓ Draft a VoiceOver checklist
○ Open a small PR recording the results
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude → Maxwell:**

> Ready for your Lighthouse screenshots from the latest main. The SPEC's M5 target is an accessibility score of 95 or more "on main screens", so Home on mobile and desktop is the minimum. If you have a minute, a Restaurant, Dish and Cart run too would let me record the target as fully met.
>
> For VoiceOver, I wrote an 18-item checklist for iOS Safari that takes about 15 minutes ([voiceover-checklist.md](/mnt/project-files/m5-a11y/voiceover-checklist.md)). Reply with each number and pass or fail, plus notes on anything that sounded off. I'll record the results as a short table in the SPEC's M5 section in a small PR. If you'd rather I note the VoiceOver pass as not done yet, just say so.

<details><summary>result</summary>

```
{"attached_outputs_attached":1,"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

_Coordinator note:_

> Main's history was rewritten (now 464ae38). When you make your PR, branch from a fresh fetch of main, and don't reuse any old local branch.

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin main && git checkout -q -B claude/project-thread-ulqei8 origin/main && git log --oneline -1
```

<details><summary>result</summary>

```
464ae38 Merge pull request #41 from mdhirsch13/claude/project-thread-282qbx-prompts
```

</details>

<details><summary>result</summary>

```
Acknowledged — no reply sent.
```

</details>
