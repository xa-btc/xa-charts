import test from "node:test";
import assert from "node:assert/strict";
import {chartLayouts,chartLinkGroup,workspaceFileVersion} from "../src/public/chart-layouts.js";

test("every layout fills the grid once and numbers tiles in reading order", () => {
  for (const [name,{rowTracks,columnTracks,areas}] of chartLayouts) {
    const occupied = new Set();
    let previous = -1;
    for (const area of areas) {
      const [top,left,bottom,right] = area.split("/").map(Number);
      assert.ok(top >= 1 && top < bottom && bottom <= rowTracks.length+1,name);
      assert.ok(left >= 1 && left < right && right <= columnTracks.length+1,name);
      const start = (top-1)*columnTracks.length + left-1;
      assert.ok(start>previous,name);
      previous = start;
      for (let row=top; row<bottom; row++) for (let col=left; col<right; col++) {
        const slot = row+"/"+col;
        assert.ok(!occupied.has(slot),name);
        occupied.add(slot);
      }
    }
    assert.equal(occupied.size,rowTracks.length*columnTracks.length,name);
  }
  for (const [id,areas] of [
    ["3 · focus right",["1/1/2/2","1/2/3/3","2/1/3/2"]],
    ["4 · focus left",["1/1/4/2","1/2/2/3","2/2/3/3","3/2/4/3"]],
    ["5 · focus top",["1/1/2/5","2/1/3/2","2/2/3/3","2/3/3/4","2/4/3/5"]],
  ]) assert.deepEqual(chartLayouts.get(id).areas,areas,id);
});

test("unequal rows give each chart an equal share of its own row", () => {
  for (const [id,counts] of [["5 · 2 over 3",[2,3]],["7 · 4 over 3",[4,3]],["9 · 5 over 4",[5,4]]]) {
    const layout = chartLayouts.get(id);
    for (const area of layout.areas) {
      const [top,left,,right] = area.split("/").map(Number);
      const width = layout.columnTracks.slice(left-1,right-1).reduce((sum,x)=>sum+x,0);
      assert.ok(Math.abs(width-1/counts[top-1]) < 1e-12,id);
    }
  }
  for (const side of [2,4,8]) assert.equal(chartLayouts.get(side+"×"+side).areas.length,side*side);
});

test("portable chart link groups accept their exact labels, retain Default by omission and version grouped exports", () => {
  const markets = {venue:"Tape",pair:"BTC-USD",interval:5};
  const mappings = {"TEST:INDEX":{...markets,type:"index"}};
  assert.equal(chartLinkGroup(undefined),undefined);
  for (const group of "123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ") assert.equal(chartLinkGroup(group),group);
  for (const value of [null,0,1,"0","10","AA","a"," A","A\n","","Default","Ω",[],{}])
    assert.throws(() => chartLinkGroup(value),/chart link group/);
  const legacy = [null,markets];
  assert.equal(workspaceFileVersion(legacy,{}),2);
  assert.equal(workspaceFileVersion(legacy,mappings),3);
  const grouped = [...legacy,{...markets,linkGroup:"A"},{...markets,linkGroup:"9"}];
  assert.equal(workspaceFileVersion(grouped,{}),4);
  assert.equal(workspaceFileVersion(grouped,mappings),4);
});
