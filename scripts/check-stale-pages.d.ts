/** Root pages Oxygen WebHelp generates and opens by script. */
export const SCRIPT_OPENED_PAGES: string[];
/** Pages, relative to outputDir, that no link from index.html reaches. */
export function findStalePages(outputDir: string): string[];
