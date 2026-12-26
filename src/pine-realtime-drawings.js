import {tableDrawing} from "./pine-realtime-tables.js";

// Coordinate-based lines, boxes and labels in the pinned engine contain only
// scalar data and their owning helper. Preserve the original instance because
// ordinary variables, arrays and past series slots may all refer to it.
function flatDrawing(registry) {
  return {registry,
    capture(handle) {
      const {_helper, ...data} = handle;
      if (Object.values(data).some(value => value != null && (typeof value === "object" || typeof value === "function")))
        throw Error("Unsupported object-valued realtime Pine drawing property");
      return data;
    },
    restore(handle, data) { Object.assign(handle,data); },
  };
}

// A Pine polyline has no setters. Its geometry is private once the factory
// has copied the coordinates, so only its deleted flag can change.
const polylineDrawing = {
  registry:"_polylines",
  capture:handle => handle._deleted,
  restore(handle,deleted) { handle._deleted = deleted; },
};
// A line fill retains two independently checkpointed lines. A duplicate call for
// the same pair updates both its color and creation bar in the pinned runtime.
const fillDrawing={
  registry:"_linefills",
  capture(handle){
    const {line1,line2,color,_createdAtBar,_deleted}=handle;
    if(color!=null&&!["string","number"].includes(typeof color))throw Error("Unsupported realtime fill color");
    return {line1,line2,color,_createdAtBar,_deleted};
  },
  restore(handle,state){Object.assign(handle,state);}
};
const fills=new WeakMap();
const adapters = [fillDrawing,flatDrawing("_labels"),flatDrawing("_lines"),flatDrawing("_boxes"),tableDrawing,polylineDrawing];
const contexts = new WeakMap();
const pointPrototypes = new WeakMap();
const polylines = new WeakMap();

export function bindRealtimeDrawings(ctx) {
  const owned=new WeakSet();
  fills.set(ctx,owned);
  const newFill=ctx.pine.linefill?.new;
  if(newFill)ctx.pine.linefill.new=(...args)=>{
    const value=newFill(...args);
    if(value&&typeof value==="object")owned.add(value);
    return value;
  };
  const point = ctx.pine.chart.point;
  pointPrototypes.set(ctx,Object.getPrototypeOf(point.from_index(0,0)));
  const handles = new WeakSet();
  polylines.set(ctx,handles);
  const originalNew = ctx.pine.polyline.new;
  ctx.pine.polyline.new = (...args) => {
    const handle = originalNew(...args);
    if (handle && Array.isArray(handle.points)) {
      if (handle.points.length > 10000) throw Error("A realtime Pine polyline exceeds 10000 chart points");
      // Pine copies the point information into a drawing. The upstream
      // factory copies just the array, leaving its individual points aliased.
      handle.points = handle.points.map(item => item.copy());
      handles.add(handle);
    }
    return handle;
  };
  const helper = ctx._drawingHelpers.find(candidate => Array.isArray(candidate._polylines));
  const rollback = helper.rollbackFromBar.bind(helper);
  helper.rollbackFromBar = idx => {
    for (const handle of helper._polylines)
      if (handle._createdAtBar >= idx) handle._deleted = true;
    rollback(idx);
  };
}

export function isRealtimePoint(ctx, value) {
  return value && typeof value === "object" && Object.getPrototypeOf(value) === pointPrototypes.get(ctx);
}

function drawingHelpers(ctx) {
  let helpers = contexts.get(ctx);
  if (!helpers) {
    helpers = new Map();
    for (const helper of ctx._drawingHelpers) {
      const adapter = adapters.find(item => Array.isArray(helper[item.registry]));
      if (adapter && helper.context === ctx) helpers.set(helper,adapter);
    }
    contexts.set(ctx,helpers);
  }
  return helpers;
}

export function isRealtimeDrawing(ctx, value) {
  return typeof value?.toPlotData === "function" && (drawingHelpers(ctx).has(value._helper) || polylines.get(ctx)?.has(value)||fills.get(ctx)?.has(value));
}

export function snapshotDrawings(ctx) {
  const snapshot = new Map();
  for (const [helper,adapter] of drawingHelpers(ctx)) {
    const handles = helper[adapter.registry];
    if (handles.length > 500) throw Error("Realtime Pine drawing registry exceeds the snapshot limit");
    const states = new Map();
    for (const handle of handles) states.set(handle,adapter.capture(handle));
    snapshot.set(helper,states);
  }
  return snapshot;
}

export function restoreDrawings(ctx, snapshot) {
  for (const [helper,adapter] of drawingHelpers(ctx)) {
    const states = snapshot.get(helper);
    const current = helper[adapter.registry];
    if (!states.size && !current.length) continue;
    for (const handle of current) {
      if (!states.has(handle)) handle._deleted = true;
    }
    for (const [handle,data] of states) adapter.restore(handle,data);
    // Eviction and native rollback can both remove a committed drawing. Put
    // it back at its original position so *.all and the next eviction agree.
    helper[adapter.registry] = [...states.keys()];
    helper.syncToPlot();
  }
}
