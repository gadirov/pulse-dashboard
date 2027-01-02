type Viewport = {
  /** Index of the first row in view. */
  firstRow: number;
  viewportHeight: number;
  rowHeight: number;
  rowCount: number;
  /** Extra rows on each side, so a small scroll does not show a gap. */
  overscan: number;
};

/** The rows worth drawing: `start` is included, `end` is not. Rows must share one height. */
export function getVisibleRows(viewport: Viewport): { start: number; end: number } {
  const { viewportHeight, rowHeight, rowCount, overscan } = viewport;
  // Safari reports positions past both ends while a scroll bounces.
  const firstRow = Math.min(Math.max(viewport.firstRow, 0), Math.max(rowCount - 1, 0));
  // One more than fits, because the first and last rows can both be partly in view.
  const rowsInView = Math.ceil(viewportHeight / rowHeight) + 1;

  return {
    start: Math.max(0, firstRow - overscan),
    end: Math.min(rowCount, firstRow + rowsInView + overscan),
  };
}
