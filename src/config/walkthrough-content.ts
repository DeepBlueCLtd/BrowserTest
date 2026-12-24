/**
 * The introductory walkthrough's notes (spec 014). Edit this file to change
 * what it says or what each note points at.
 *
 * The `.lx-` selectors are parts of the page made by the template's layout
 * script (dita/template/course-map/layout.js). If one is renamed there, its note
 * still shows, but without an outline.
 */

import type { WalkthroughPhase } from '../types/contracts.js';

/** Somewhere a note can point, and what it says there. */
export interface WalkthroughPlace {
  /** CSS selector. ` >>> ` steps into a component's shadow root. */
  target: string;
  text: string;
}

export interface WalkthroughNote {
  title: string;
  /** The first place that is on show is used; the first one's text if none is. */
  places: readonly [WalkthroughPlace, ...WalkthroughPlace[]];
}

const FOLDED = '.lx-fold';

export const WALKTHROUGH_NOTES: Record<WalkthroughPhase, readonly WalkthroughNote[]> = {
  login: [
    {
      title: 'New here?',
      places: [
        {
          target: 'qd-login',
          text: 'See how to log in, in three short notes. If you have logged in to this course before, carry on and log in.',
        },
      ],
    },
    {
      title: 'Your name and service ID',
      places: [
        {
          target: 'qd-login >>> input[name="serviceId"]',
          text: 'Enter your name, then your own service ID. Your answers are kept under that ID, so use the same one every time.',
        },
      ],
    },
    {
      title: 'Your PIN',
      places: [
        {
          target: 'qd-login >>> input[name="pin"]',
          text: 'First time here? Choose any 4 digits and remember them. Otherwise, use the PIN you chose before. If you forget it, your instructor can reset it.',
        },
      ],
    },
    {
      title: 'Log in',
      places: [
        {
          target: 'qd-login >>> button.login-btn',
          text: 'Press this button. The first time, it says Create and asks for your PIN again, to make sure you typed what you meant.',
        },
      ],
    },
  ],
  course: [
    {
      title: 'You are logged in',
      places: [
        {
          target: 'qd-status',
          text: 'See how the course works, in three short notes. Your instructor can see whether you did.',
        },
        {
          target: FOLDED,
          text: 'See how the course works, in three short notes. Your instructor can see whether you did.',
        },
      ],
    },
    {
      title: 'The course',
      places: [
        {
          target: 'body:not(.lx-slim) .lx-rail',
          text: 'Every page is listed here, and you can open them in any order. The circle beside a page fills in as you get its answers right.',
        },
        {
          target: '.lx-rail',
          text: 'Every page is listed here, and you can open them in any order. The list is folded to make room: press » to see its names. A circle fills in as you get the page right.',
        },
      ],
    },
    {
      title: 'Answering',
      places: [
        {
          target: '.lx-go',
          text: 'This opens the next page with something left to do. You take each page one step at a time, and your answers save themselves.',
        },
        {
          target: '.lx-step-foot',
          text: 'Answer the question or fill in the analysis, then press Next. Your work saves itself. You see at once if an answer is right, and you can try again. Your instructor sees how many tries you needed.',
        },
      ],
    },
    {
      title: 'Progress, help and logging out',
      places: [
        {
          target: 'qd-status',
          text: 'Your progress is here. Press ? for help, or to see this again. Press Logout when you finish, because other people use this computer.',
        },
        {
          target: FOLDED,
          text: 'Press this to see your progress, help and Logout. Log out when you finish, because other people use this computer.',
        },
      ],
    },
  ],
};
