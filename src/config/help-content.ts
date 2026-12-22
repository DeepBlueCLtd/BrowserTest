/**
 * Help Content Configuration
 *
 * Centralized help text for all panels. Edit this file to update help content.
 * Feature: 008-user-guidance-popups
 */

export type HelpPanelType = 'login' | 'status' | 'instructor';

export interface HelpContent {
  title: string;
  body: string;
}

/**
 * Help content for each panel type
 */
const HELP_CONTENT: Record<HelpPanelType, HelpContent> = {
  login: {
    title: 'Login Help',
    body: '<p>Enter <strong>Name</strong> and <strong>Service ID</strong> to log in.  Provide a new <strong>4-digit PIN</strong> if this is your first visit to this release of this document, otherwise use the PIN you previously created. Your instructor is able to reset PINs.  See the <b>Feedback</b> page for more support.</p><p> <strong>Instructors:</strong> click "Instructor" for instructor login page (password accompanies distribution).</p>',
  },

  status: {
    title: 'Student View',
    // The circles the course list draws (dita/template/course-map/layout.js); one
    // meaning each, matching the state calculator (SRD 013 UX-09)
    body: '<p>The circle beside each page in the course list shows your progress:<ul><li><strong>Empty</strong>: not started</li><li><strong>Half full</strong>: started, with something unanswered, incorrect or not filled in</li><li><strong>Full</strong>: every question correct and every analysis field filled in</li></ul></p><p>On a quiz page, each answer shows <strong>✓ Correct</strong> or <strong>✗ Incorrect</strong>. You can change an answer at any time.</p><p>Beside your name are the questions you have answered in the whole course, and how many are correct.</p>',
  },

  instructor: {
    title: 'Instructor Tools',
    body: '<p><ul><li><strong>Show current answers</strong>: Toggle for display of student answers for the current page.</li><li><strong>View All Scores</strong>: View table scores for all students.</li><li><strong>Reset PIN</strong>: Reset student PINs.</li><li><strong>Export CSV</strong>: CSV download of all scores/answers.</li><li><strong>Save backup</strong>: Save every student record to a file. Clearing browser data deletes the class, so save one after each session and keep it safe.</li><li><strong>Restore backup</strong>: Load a saved backup into this browser. Newer work already in the browser is kept.</li><li><strong>Erase All Data</strong>: Clear all stored student data.</li></ul></p>',
  },
};

/**
 * Get help content for a panel type
 */
export function getHelpContent(panelType: HelpPanelType): HelpContent {
  return HELP_CONTENT[panelType];
}
