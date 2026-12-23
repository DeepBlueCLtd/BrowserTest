# Keeping the docs current

When these pages must change, who changes them, and what is checked by machine. The master copy is
the Markdown in this repository. Nobody edits the published site.

## When

| When | What to do | Who |
|---|---|---|
| **Every pull request** that changes what a person sees, does or relies on | Change the pages in the [table below](#which-page) in the same pull request. Say which in its description, or say why none | Whoever makes the change, person or AI agent. The reviewer checks it |
| **Every decision** by the project owner | Add a row to the [decision log](decisions.md), and correct any page that says otherwise | Whoever acts on the decision |
| **Before every release** | Do the [release read-through](#release-read-through) | Whoever prepares the release |
| **After an audit**, or a problem in a classroom | Update the page it concerns: accessibility, security, or the classroom guide | Whoever ran the audit or fixed the problem |

A merge to `main` publishes the pages within a few minutes. The author zip carries its own copy of the
author and classroom guides, so those reach authors only with the **next release**.

## Which page

| If you change… | Update |
|---|---|
| Anything a student or instructor sees or presses | [Student and instructor guide](../classroom/guide.md), the [test-day checklist](../classroom/test-day.md) if a step changes, and the [walkthrough](#screenshots) |
| Authoring rules, a template parameter, or how to publish | [Publishing from Oxygen](../../../dita/AUTHORS.md), [Author overview](../authors/index.md) |
| The template, its XSLT or the layout script | [Publishing template](../../../dita/README.md), [`dita/template/README.md`](../../../dita/template/README.md) |
| A setting, an event, start-up, or how answers are saved | [Architecture and design](design.md) |
| What is stored, exported or erased | [Data inventory](../security/data-inventory.md), and [design](design.md#stored-data) |
| Login, passwords, PINs or answer encoding | [Security controls](../../SECURITY.md), [Reviewer summary](../security/index.md) |
| A test, CI check or build command | [Maintainer guide](../../MAINTAINERS.md), and [Assurance evidence](../security/assurance.md) if a reviewer relies on it |
| Supported browsers, a known limit, or the project's status | [BrowserTest at a glance](../overview.md), and search the other pages for the old statement |
| The release steps or what the zip holds | [Release process](../../RELEASE.md) |
| A page's name, or a new page | `docs/system/site.json`. Mark it `"offline": true` if authors or instructors need it in the zip |

### Screenshots

After a visible change, run `npm run build:dita && npm run walkthrough:capture`, look through the new
pictures, and correct any caption in `docs/walkthrough/index.html` that no longer fits. The guides use
the same pictures.

Put screenshots in the pull request too, whenever it changes something a person sees or a picture would
help the reviewer check it. The pull request template has a place for them.

## What is checked by machine

| Check | Catches |
|---|---|
| `npm run docs:site`, on every pull request | A broken link, or a page that cannot be reached |
| `tests/unit/scripts/docs-match-code.test.ts`, on every pull request | A setting, event, browser-storage key or instructor button that a page leaves out; an event that no longer exists; a wrong database version or idle time |

Neither can tell whether a sentence is still true or a picture is still right. Only the person making
the change, the reviewer and the release read-through can. If a fact goes stale and could have been
compared with the code, add it to the test.

## Release read-through

1. List what changed since the last release:
   `git log --oneline vX.Y.Z..HEAD -- src dita/template`.
2. For each change, check that the pages in the [table above](#which-page) say so.
3. With the demo open, follow the [test-day checklist](../classroom/test-day.md) and the
   [student and instructor guide](../classroom/guide.md) step by step. These go in the zip, so a mistake
   lasts until the next release.
4. Read [BrowserTest at a glance](../overview.md), above all its limits and "Where it stands".
5. Where a page says when it was checked, change the date, but only if you checked it.
