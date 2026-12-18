/**
 * Runs the publish-time answer stylesheet with the xslt3 processor (issue #121).
 *
 * Oxygen is not available in CI. The harness stands in for Oxygen's parameter
 * function, so these tests exercise the stylesheet's own checks on topics shaped
 * like DITA-OT's preprocessed output (elements carry their @class).
 */

import { describe, it, expect } from 'vitest';
import { spawnSync } from 'child_process';
import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';

const root = resolve(__dirname, '../../..');
const harness = resolve(root, 'tests/fixtures/xslt/answer-encoding-harness.xsl');
const xslt3 = resolve(root, 'node_modules/xslt3/xslt3.js');

const options = (count: number): string =>
  Array.from({ length: count }, (_, i) => `<li class="- topic/li ">Option ${i + 1}</li>`).join('');

const mcqRow = (question: string, answer: string, optionCount: number): string =>
  `<strow class="- topic/strow ">` +
  `<stentry class="- topic/stentry ">${question}</stentry>` +
  `<stentry class="- topic/stentry ">${answer}</stentry>` +
  `<stentry class="- topic/stentry "><ol class="- topic/ol ">${options(optionCount)}</ol></stentry>` +
  `</strow>`;

const numericRow = (question: string, answer: string, tolerance: string): string =>
  `<strow class="- topic/strow ">` +
  `<stentry class="- topic/stentry ">${question}</stentry>` +
  `<stentry class="- topic/stentry ">${answer}</stentry>` +
  `<stentry class="- topic/stentry ">${tolerance}</stentry>` +
  `</strow>`;

const topic = (rows: string): string =>
  `<topic class="- topic/topic " id="quiz-topic"><body class="- topic/body ">` +
  `<simpletable class="- topic/simpletable " outputclass="qd-quiz">${rows}</simpletable>` +
  `</body></topic>`;

function publish(xml: string): { status: number | null; output: string } {
  const dir = mkdtempSync(join(tmpdir(), 'qd-xsl-'));
  const source = join(dir, 'topic.xml');
  writeFileSync(source, xml);
  const run = spawnSync(process.execPath, [xslt3, `-xsl:${harness}`, `-s:${source}`], {
    encoding: 'utf8',
  });
  return { status: run.status, output: `${run.stdout}${run.stderr}` };
}

describe('quizAnswerEncoding.xsl: MCQ answer range (issue #121)', () => {
  it('publishes MCQ answers from 1 to the number of options', () => {
    const run = publish(topic(mcqRow('First?', '1', 4) + mcqRow('Last?', '4', 4)));
    expect(run.status).toBe(0);
    expect(run.output).toContain('qd1:');
  }, 30_000);

  it.each([
    ['larger than the number of options', '5'],
    ['zero', '0'],
    ['negative', '-1'],
    ['not a whole number', '2.5'],
  ])(
    'stops the build when an MCQ answer is %s',
    (_case, answer) => {
      const run = publish(topic(mcqRow('Which sonar uses echoes?', answer, 4)));
      expect(run.status).not.toBe(0);
      expect(run.output).toContain(`MCQ answer "${answer}"`);
      expect(run.output).toContain('quiz-topic');
      expect(run.output).toContain('Which sonar uses echoes?');
      expect(run.output).toContain('4 options');
    },
    30_000,
  );

  it('leaves numeric questions alone, whatever their value', () => {
    const run = publish(topic(numericRow('Beam width?', '15', '2')));
    expect(run.status).toBe(0);
  }, 30_000);
});
