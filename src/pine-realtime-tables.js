export const tableDrawing = {
  kind:"table",
  registry:"_tables",
  capture(table) {
    // The helper is a reference to this worker's Pine context. Everything
    // else is table data, including nested cells, merge anchors and styles.
    const {_helper, ...data} = table;
    return structuredClone(data);
  },
  restore(table, saved) {
    // Subsequent updates can edit the same cell repeatedly. Restore into the
    // original table handle without letting those writes mutate the checkpoint.
    Object.assign(table,structuredClone(saved));
  },
};
