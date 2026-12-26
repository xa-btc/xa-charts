// A band holds equally sized charts. Adjacent rows (or columns) can have
// different counts, e.g. two full-width rows containing four and three charts.
export const chartLayouts = new Map();

export function chartLinkGroup(value) {
  if (value !== undefined && (typeof value !== "string" || !/^[1-9A-Z]$/.test(value)))
    throw Error("A chart link group must be a single digit 1–9 or letter A–Z.");
  return value;
}

export function workspaceFileVersion(cells,mappings) {
  if (cells.some(cell => cell?.linkGroup !== undefined)) return 4;
  return Object.keys(mappings).length ? 3 : 2;
}

function bands(name, counts, direction = "rows") {
  const cuts = [...new Set(counts.flatMap(count =>
    Array.from({length:count + 1}, (_, i) => i / count)))].sort((a,b) => a - b);
  const subdivisions = cuts.slice(1).map((edge,i) => edge - cuts[i]);
  const equalBands = counts.map(() => 1);
  const rows = direction === "rows";
  const rectangles = [];
  for (const [band,count] of counts.entries()) {
    for (let i=0; i<count; i++) {
      const first = cuts.indexOf(i/count) + 1;
      const last = cuts.indexOf((i+1)/count) + 1;
      rectangles.push(rows ? [band+1,first,band+2,last] : [first,band+1,last,band+2]);
    }
  }
  // Workspace tile indices follow reading order, including on a rotated layout.
  rectangles.sort((a,b) => a[0]-b[0] || a[1]-b[1]);
  const maximum = Math.max(...counts);
  chartLayouts.set(name,{
    name, rows: rows ? counts.length : maximum, cols: rows ? maximum : counts.length,
    rowTracks: rows ? equalBands : subdivisions, columnTracks: rows ? subdivisions : equalBands,
    areas: rectangles.map(rect => rect.join("/")),
  });
}

function grid(rows, columns) {
  bands(rows+"×"+columns, Array(rows).fill(columns));
}

grid(1,1);
grid(1,2); grid(2,1);
grid(1,3); grid(3,1);
bands("3 · focus left",[1,2],"columns");
bands("3 · focus right",[2,1],"columns");
bands("3 · focus bottom",[2,1]);
bands("3 · focus top",[1,2]);

grid(2,2); grid(4,1); grid(1,4);
bands("4 · focus left",[1,3],"columns");
bands("4 · focus right",[3,1],"columns");
bands("4 · focus top",[1,3]);
bands("4 · focus bottom",[3,1]);
bands("4 · stack right",[1,1,2],"columns");
bands("4 · stack left",[2,1,1],"columns");
bands("4 · split top",[2,1,1]);

bands("5 · focus top",[1,4]);
grid(1,5); grid(5,1);
bands("5 · focus left",[1,4],"columns");
bands("5 · focus right",[4,1],"columns");
bands("5 · 2 over 3",[2,3]);
bands("5 · 3 over 2",[3,2]);
bands("5 · focus bottom",[4,1]);
bands("5 · stack right",[1,1,3],"columns");
bands("5 · stack left",[3,1,1],"columns");

grid(2,3); grid(1,6); grid(6,1); grid(3,2);
bands("6 · 2 over 4",[2,4]);
bands("6 · 4 over 2",[4,2]);
bands("7 · 4 over 3",[4,3]);
grid(1,7);
bands("7 · focus left",[1,6],"columns");
grid(2,4); grid(4,2); grid(1,8); grid(8,1);
grid(3,3);
bands("9 · 5 over 4",[5,4]);
grid(1,9); grid(9,1);
grid(2,5); grid(1,10); grid(10,1);
grid(2,6); grid(4,3); grid(1,12); grid(3,4);
grid(2,7); grid(2,8); grid(4,4); grid(8,8);

export function trackSizes(weights, minimumExtent = 0) {
  const total = weights.reduce((sum,weight) => sum+weight,0);
  return weights.map(weight => {
    const fraction = weight / total;
    return "minmax(" + (minimumExtent*fraction).toFixed(3) + "px," + fraction.toFixed(8) + "fr)";
  }).join(" ");
}
