/**
 * Introductory Walkthrough Component (spec 014)
 *
 * A small card of notes beside the part of the page each one explains. It has
 * two phases. Before login nobody is known, so the first phase's result waits in
 * sessionStorage and is written to the record of whoever logs in. The second
 * starts after login and is written straight away.
 *
 * It is not a dialog: the page keeps working while it shows, and it takes the
 * focus only when the student asked for it.
 *
 * @element qd-walkthrough
 */

import { LitElement, html, css, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import {
  STORAGE_KEYS,
  type SessionData,
  type WalkthroughMark,
  type WalkthroughPhase,
} from '../types/contracts.js';
import {
  WALKTHROUGH_NOTES,
  type WalkthroughNote,
  type WalkthroughPlace,
} from '../config/walkthrough-content.js';
import { getStorageService } from '../services/storage-service.js';
import { recordWalkthrough } from '../services/walkthrough.js';
import { isStudentLoggedIn } from '../utils/session-state.js';
import { getJSON, setJSON } from '../utils/storage-helpers.js';
import { warn } from '../utils/logger.js';

/** What this tab remembers from page to page, until logout. */
interface Held {
  /** The phase on show, and the note reached in it */
  phase?: WalkthroughPhase;
  index?: number;
  /**
   * Results not yet on a record: the first phase's, until someone logs in, and
   * any whose save was cut off because the student went to another page
   */
  results?: Partial<Record<WalkthroughPhase, WalkthroughMark>>;
}

/** Gap between the card and what it points at, or the window's edge */
const GAP = 16;
/** Kept clear at the top and bottom, where a protective marking may be */
const EDGE = 36;

/** The logged-in student's session, or null for nobody or an instructor. */
function studentSession(): SessionData | null {
  const session = getJSON<SessionData>(STORAGE_KEYS.SESSION);
  return session && session.serviceId !== 'INSTRUCTOR' && isStudentLoggedIn() ? session : null;
}

/** Find a place's element, if it is on show. */
function findTarget(place: WalkthroughPlace): HTMLElement | null {
  let scope: ParentNode | null | undefined = document;
  let found: HTMLElement | null = null;
  for (const selector of place.target.split(' >>> ')) {
    found = scope?.querySelector<HTMLElement>(selector) ?? null;
    scope = found?.shadowRoot;
  }
  const shown = found && found.getClientRects().length > 0;
  return shown && getComputedStyle(found!).visibility !== 'hidden' ? found : null;
}

@customElement('qd-walkthrough')
export class QdWalkthrough extends LitElement {
  @state() private phase: WalkthroughPhase | null = null;
  @state() private index = 0;
  /** Where the card and the outline go, as CSS. */
  @state() private cardAt: Record<string, string> = {};
  @state() private ringAt: Record<string, string> | null = null;
  @state() private text = '';

  /** The service ID whose record has been looked at: `qd:login` comes twice. */
  private checkedFor = '';
  private follow?: number;

  static override styles = css`
    :host {
      font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
    }

    .card {
      position: fixed;
      z-index: 1001;
      box-sizing: border-box;
      width: 340px;
      max-width: calc(100vw - 32px);
      padding: 16px 18px;
      background: var(--qd-color-surface, #fff);
      color: var(--qd-color-text, #333);
      border: 1px solid var(--qd-color-warning, #b26a00);
      border-radius: 8px;
      box-shadow: 0 6px 24px var(--qd-color-shadow, rgba(0, 0, 0, 0.3));
      font-size: 15px;
      line-height: 1.5;
    }

    /* Shows the place without getting in the way of using it */
    .ring {
      position: fixed;
      z-index: 1000;
      box-sizing: border-box;
      border: 3px solid var(--qd-color-warning, #b26a00);
      border-radius: 8px;
      pointer-events: none;
    }

    h2 {
      margin: 0 32px 6px 0;
      font-size: 17px;
      line-height: 1.3;
    }

    p {
      margin: 0;
    }

    .foot {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 14px;
    }

    .count {
      margin-right: auto;
      font-size: 13px;
      color: var(--qd-color-text-muted, #555);
    }

    button {
      min-height: 32px;
      padding: 6px 14px;
      border: 1px solid var(--qd-color-border, #767676);
      border-radius: 4px;
      background: none;
      color: inherit;
      font: inherit;
      font-size: 14px;
      cursor: pointer;
    }

    button:hover {
      background: var(--qd-color-surface-alt, #f0f0f0);
    }

    button.main {
      background: var(--qd-color-primary, #0066cc);
      border-color: var(--qd-color-primary, #0066cc);
      color: var(--qd-color-on-accent, white);
      font-weight: 600;
    }

    button.main:hover {
      background: var(--qd-color-primary-strong, #0052a3);
    }

    button.close {
      position: absolute;
      top: 10px;
      right: 10px;
      width: 32px;
      padding: 0;
      border-color: transparent;
      font-size: 20px;
      line-height: 1;
    }

    button:focus-visible,
    .card:focus-visible {
      outline: 3px solid var(--qd-color-focus-ring, rgba(0, 102, 204, 0.7));
      outline-offset: 2px;
    }

    @media print {
      :host {
        display: none;
      }
    }
  `;

  override connectedCallback() {
    super.connectedCallback();
    document.addEventListener('qd:login', this.handleLogin);
    document.addEventListener('qd:cache-rebuild', this.handleRecordReady);
    document.addEventListener('qd:logout', this.handleLogout);
    document.addEventListener('qd:walkthrough-start', this.handleStart);
    if (studentSession()) {
      void this.offerCourse();
    } else if (!getJSON(STORAGE_KEYS.SESSION)) {
      const held = this.held;
      if (!held.results?.login) this.show('login', held.index ?? 0);
    }
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('qd:login', this.handleLogin);
    document.removeEventListener('qd:cache-rebuild', this.handleRecordReady);
    document.removeEventListener('qd:logout', this.handleLogout);
    document.removeEventListener('qd:walkthrough-start', this.handleStart);
    window.clearInterval(this.follow);
  }

  private get held(): Held {
    return getJSON<Held>(STORAGE_KEYS.WALKTHROUGH) ?? {};
  }
  private hold(change: Held): void {
    setJSON(STORAGE_KEYS.WALKTHROUGH, { ...this.held, ...change });
  }

  private get notes(): readonly WalkthroughNote[] {
    return this.phase ? WALKTHROUGH_NOTES[this.phase] : [];
  }

  private show(phase: WalkthroughPhase, index = 0): void {
    this.phase = phase;
    this.index = Math.min(index, WALKTHROUGH_NOTES[phase].length - 1);
    this.hold({ phase, index: this.index });
    this.place();
    // The page moves under the card: panels change height, the list folds away,
    // the layout redraws its rows. Looking again is simpler than hearing of each.
    window.clearInterval(this.follow);
    this.follow = window.setInterval(() => this.place(), 250);
  }

  private hide(): void {
    this.phase = null;
    this.ringAt = null;
    window.clearInterval(this.follow);
    this.hold({ phase: undefined, index: undefined });
  }

  private mark(outcome: WalkthroughMark['outcome']): WalkthroughMark {
    return {
      outcome,
      step: this.index + 1,
      steps: this.notes.length,
      at: new Date().toISOString(),
    };
  }

  /** The student chose: close, and keep the result. */
  private finish(outcome: WalkthroughMark['outcome']): void {
    const phase = this.phase;
    if (!phase) return;
    const mark = this.mark(outcome);
    const hadFocus = document.activeElement === this;
    this.hide();
    this.holdResult(phase, mark);
    const session = studentSession();
    if (session) void this.saveResults(session);
    if (hadFocus) this.returnFocus();
  }

  private holdResult(phase: WalkthroughPhase, mark?: WalkthroughMark): void {
    this.hold({ results: { ...this.held.results, [phase]: mark } });
  }

  /** Write the held results to the student's record, letting go of each once it is there. */
  private async saveResults(session: SessionData): Promise<void> {
    try {
      for (const phase of ['login', 'course'] as const) {
        const mark = this.held.results?.[phase];
        if (!mark) continue;
        await getStorageService().updateStudentRecord(session, (record) =>
          recordWalkthrough(record, phase, mark),
        );
        // Unless a newer one took its place, or a logout cleared it, meanwhile
        if (this.held.results?.[phase]?.at === mark.at) this.holdResult(phase);
      }
    } catch (err) {
      warn(`Walkthrough result not saved: ${(err as Error).message}`);
    }
  }

  /** Send the focus to the panel the walkthrough was about, not the top of the page. */
  private returnFocus(): void {
    const next =
      document.querySelector('qd-login[data-show]')?.shadowRoot?.querySelector('input') ??
      document.querySelector('qd-status')?.shadowRoot?.querySelector<HTMLElement>('.status-panel');
    next?.focus();
  }

  /**
   * Someone logged in. Doing what the first phase explains, part-way through it,
   * completes it; ignoring its welcome is no choice at all.
   */
  private handleLogin = (): void => {
    if (this.phase === 'login') {
      const started = this.index > 0;
      const mark = this.mark('completed');
      this.hide();
      if (started) this.holdResult('login', mark);
    }
    if (!studentSession()) this.forget();
  };

  /** The student's record exists by now, so it can be read and written. */
  private handleRecordReady = (): void => {
    void this.offerCourse();
  };

  private async offerCourse(): Promise<void> {
    const session = studentSession();
    if (!session || this.checkedFor === session.serviceId) return;
    this.checkedFor = session.serviceId;
    const { phase, index } = this.held;
    await this.saveResults(session);
    const record = await getStorageService().loadStudentRecord(session);
    // Logged out, or asked for from the help popup, while that was read
    if (studentSession()?.serviceId !== session.serviceId || this.phase) return;
    if (phase === 'course') this.show('course', index);
    else if (!record.walkthrough?.course && !this.held.results?.course) this.show('course');
  }

  private forget(): void {
    sessionStorage.removeItem(STORAGE_KEYS.WALKTHROUGH);
    this.checkedFor = '';
  }

  /** The next person at this computer may be new. */
  private handleLogout = (): void => {
    this.forget();
    this.show('login');
  };

  /** Asked for from a help popup. */
  private handleStart = (): void => {
    if (studentSession()) this.show('course');
    else if (!getJSON(STORAGE_KEYS.SESSION)) this.show('login');
    else return;
    // After the help popup has closed and handed the focus back
    window.setTimeout(() => this.renderRoot.querySelector<HTMLElement>('.card')?.focus(), 0);
  };

  private handleKeydown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') this.finish('closed');
  };

  private go(by: number): void {
    if (this.phase) this.show(this.phase, this.index + by);
  }

  /** Put the card beside what the note is about: right, below, above, or the corner. */
  private place(): void {
    const note = this.notes[this.index];
    if (!note) return;
    const place = note.places.find((p) => findTarget(p));
    const target = place ? findTarget(place) : null;
    // Set once: a second value in between would count as a change and place again, for ever
    this.text = (place ?? note.places[0]).text;
    const box = target?.getBoundingClientRect();
    const card = this.renderRoot.querySelector('.card')?.getBoundingClientRect();
    const width = card?.width || 340;
    const height = card?.height || 200;
    const maxLeft = window.innerWidth - width - GAP;
    // Keep clear of the layout's Back and Next bar, which the student needs throughout
    const bar = document.querySelector('.lx-step-foot')?.getBoundingClientRect();
    const maxTop = (bar?.height ? bar.top : window.innerHeight - EDGE + GAP) - height - GAP;
    let left = maxLeft;
    let top = maxTop;
    if (box) {
      if (box.right + GAP <= maxLeft) {
        left = box.right + GAP;
        top = box.top;
      } else {
        left = box.left;
        top = box.bottom + GAP <= maxTop ? box.bottom + GAP : box.top - height - GAP;
      }
    }
    const cardAt = {
      left: `${Math.max(GAP, Math.min(left, maxLeft))}px`,
      top: `${Math.max(EDGE, Math.min(top, maxTop))}px`,
    };
    const ringAt = box && {
      left: `${box.left - 5}px`,
      top: `${box.top - 5}px`,
      width: `${box.width + 10}px`,
      height: `${box.height + 10}px`,
    };
    if (JSON.stringify([cardAt, ringAt]) !== JSON.stringify([this.cardAt, this.ringAt])) {
      this.cardAt = cardAt;
      this.ringAt = ringAt ?? null;
    }
  }

  /** The card's height depends on its words, so place it again once they are in. */
  protected override updated(changed: Map<PropertyKey, unknown>): void {
    if (this.phase && (changed.has('phase') || changed.has('index') || changed.has('text'))) {
      this.place();
    }
  }

  override render() {
    const note = this.notes[this.index];
    if (!note) return nothing;
    const first = this.index === 0;
    const last = this.index === this.notes.length - 1;
    return html`
      ${this.ringAt ? html`<div class="ring" style=${styleMap(this.ringAt)}></div>` : nothing}
      <section
        class="card"
        aria-label="Walkthrough"
        tabindex="-1"
        style=${styleMap(this.cardAt)}
        @keydown=${this.handleKeydown}
      >
        <div aria-live="polite">
          <h2>${note.title}</h2>
          <p>${this.text}</p>
        </div>
        <div class="foot">
          <span class="count">${this.index + 1} of ${this.notes.length}</span>
          ${
            first
              ? html`<button type="button" @click=${() => this.finish('skipped')}>Skip</button>`
              : html`<button type="button" @click=${() => this.go(-1)}>Back</button>`
          }
          <button
            type="button"
            class="main"
            @click=${() => (last ? this.finish('completed') : this.go(1))}
          >
            ${first ? 'Show me' : last ? 'Done' : 'Next'}
          </button>
        </div>
        <button
          type="button"
          class="close"
          aria-label="Close the walkthrough"
          @click=${() => this.finish('closed')}
        >
          <span aria-hidden="true">×</span>
        </button>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qd-walkthrough': QdWalkthrough;
  }
}
