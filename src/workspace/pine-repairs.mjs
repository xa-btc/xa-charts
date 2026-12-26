// Local chart variants. Registered only when the exact original and any libraries are present.
import {createHash} from "node:crypto";
import {pineLibraryHash} from "../library.js";

const hash=source=>createHash("sha256").update(source).digest("hex");
const variants=[
  ["8223f5631bfd0c62b58d6dcc9c2be4603f87dde070035628a91a79353a5d8dd3","Order Blocks and Breaker Blocks"],
  ["42845da55b329e53935e8e369046985ac98bff7f30a3a176b5e7a04eacbdb029","Pure Price Action Order Breaker Blocks"],
  ["cc57c0781f1f2eec5f9053c1b2793ffe1f88d05a330762b97d4ad75597ce829d","Volume Bubbles Liquidity Heatmap"],
  ["7a02a114b73729f80f838c3b618ec23f3dd7384420623dee265080292e82c99f","Weekly Stacked Daily Changes"],
  ["72995748b1f092b3a973bcd3d2de1f941421a2cc34765e069421beaa09697fd6","BOS Fakeout Trap"],
  ["1c098d02ceb9dd0eeb137968cc18aacb2b03ca4688ffee0931aa49ddf46e6ae8","Indicators Overlay","5f18a3c3d26c8a800f849670b026737c17fefa6ac715f754c48fa0c0afc3bbef"],
  ["9aa8e3605ec71b6ab9a301e50168d122a847ca6c4ef7cc44b504b1b24397f9ea","Support Resistance Channels Multi Time Frame"],
];
export function repairSource({source,libraries={}}){
  const fingerprint=hash(source),index=variants.findIndex(([h])=>h===fingerprint);
  if(index<0||variants[index][2]!==pineLibraryHash(libraries))return null;
  const [,title]=variants[index];
  if(index===0||index===1){
    for(const [side,key] of [["Bull","bullish_ob"],["Bear","bearish_ob"]]){
      source=source.replace("if show"+side+" > 0","if show"+side+" > 0 and "+key+".size() > 0");
      if(index===0)source=source.replace("show"+side+"-1, "+key+".size())","show"+side+"-1, "+key+".size()-1)");
    }
  }
  if(index===2){
    // A one-tick price range can round the requested row size to zero.
    source=source.replace("math.round_to_mintick((histogram.top - histogram.bottom)/histogramSizeInput)",
      "math.max(syminfo.mintick, math.round_to_mintick((histogram.top - histogram.bottom)/histogramSizeInput))")
      .replace("level                           := math.min(level,histogram.levels.size() - 1)",
        "level                           := math.max(0,math.min(level,histogram.levels.size() - 1))");
  }
  if(index===3){
    source=source.replace("if dow < dow[1]","if prices.size() == 0 or dow < dow[1]")
      .replace("if barstate.islast\n    x1","if barstate.islast and not na(prices) and prices.size() > 0\n    x1")
      .replace("if showMonth\n","if showMonth and not na(get_month_array.get(0))\n");
  }
  if(index===4){
    const first=source.indexOf("    for i = array.size(caseDir) - 1 to 0");
    const last=source.indexOf("    if array.size(doneLabels)",first);
    if(first<0||last<first)throw Error("Missing reversal loop");
    source=source.slice(0,first)+"    if array.size(caseDir) > 0\n"+
      source.slice(first,last).replace(/^(?=.+)/gm,"    ")+source.slice(last);
  }
  if(index===5){
    const key="LonesomeTheBlue/DrawIndicatorOnTheChart/6";
    const text=libraries[key].replace("for x = 0 to (not na(array.get(levels, 0)) ? array.size(levels) - 1 : na)",
      "int lastHorizontal = not na(array.get(levels, 0)) ? array.size(levels) - 1 : na\n        for x = 0 to lastHorizontal");
    if(text===libraries[key])throw Error("Missing level bounds");
    libraries={[key]:text+"\n// XA local compatibility edit: evaluate na before the loop.\n"};
  }
  if(index===6){
    source=source.replaceAll("to array.size(pivotvals) - 1","to (array.size(pivotvals) > 0 ? array.size(pivotvals) - 1 : na)");
  }
  return {title,source:source+"\n// XA local variant · "+title+" · original SHA-256 "+fingerprint+"\n",libraries};
}

const affected=/(?:\/(?:order-blocks-breaker-blocks|pure-price-action-order-breaker-blocks|volume-bubbles-liquidity-heatmap|weekly-stacked-daily-changes|BOS Fakeout Trap, [^/]+|Indicators Overlay \[uwUfCFF8\]|Support Resistance Channels Zones Multi Time Frame \[DrcEUv8C\])\.pine)$/;
export async function localVariants(files,credits,readSource,imports){
  const found=new Map();
  for(const [id,location] of files){
    if(typeof location!=="string"||!affected.test(id))continue;
    const source=await readSource(location);
    const fixed=repairSource({source,libraries:imports(source)});
    if(!fixed)continue;
    const name="XA/"+fixed.title+" (local variant).pine";
    if(files.has(name))continue;
    const libraries=Object.entries(fixed.libraries).map(([key,source])=>({key,source,sha256:hash(source)}));
    found.set(name,{original:id,source:fixed.source,libraries,credit:{...credits.get(id),title:fixed.title+" · Local variant"}});
  }
  return found;
}
