/**
 * Buttons and fields in the panel's own font. Browsers give form controls the system font
 * unless told otherwise, so every component that draws one includes this.
 */

import { css } from 'lit';

export const controlFont = css`
  button,
  input,
  textarea {
    font-family: inherit;
  }
`;
