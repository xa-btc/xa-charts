import path from "node:path";
import {lstatSync, realpathSync} from "node:fs";
import identity from "../config/app.json" with {type:"json"};

export const {edition,local,remote} = identity;
// Retain useful feed, script and HTTP errors while keeping private paths and credentials out of the UI.
export function diagnostic(value) {
  if (typeof value!=="string") return value;
  const line=value.replace(/[\u0000-\u001f\u007f]/g," ");
  if (/[a-z]:[\\/]|\\\\|\/(?:users|home|root|tmp|var|etc|private|mnt|opt)\/|:\/\/|@|(?:token|secret|password|authorization|api[-_ ]?key|chat_id|cookie|bearer|private key)\s*[:= ]|\bwebhooks?\//i.test(line))
    return "[sensitive detail omitted]";
  return line.slice(0,500);
}

// Tests must opt into a loopback sink. Never inherit the operator's actual destinations.
export function fixtureDestinations(env) {
  const port=env.XIEW_TEST_TS_PORT;
  if (port!==undefined) {
    if(!/^\d{4,5}$/.test(port) || Number(port)<1024 || Number(port)>65535)
      throw Error("Invalid test receiver port");
    return {TS_WEBQUERY_BASE:"http://127.0.0.1:"+port,TS_CHANNEL_ID:"7",TS_API_KEY:"fixture"};
  }
  return env.XIEW_TEST_DISCORD==="1"?{DISCORD_WEBHOOK_URL:"http://127.0.0.1:1/unused"}:{};
}
export function appPort(raw = local) {
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 0 || port > 65535 || !/^\d+$/.test(String(raw))) throw Error("Invalid local port");
  if (identity.protected.includes(port) || port === remote) throw Error("Reserved by another XA Charts listener");
  return port;
}

// Resolve existing ancestors before creating directories. A new leaf may sit below a junction.
function canonical(p) {
  if (lstatSync(p,{throwIfNoEntry:false})) return realpathSync.native(p);
  const parent=path.dirname(p);
  if (parent===p) throw Error("Cannot resolve storage root");
  return path.join(canonical(parent),path.basename(p));
}
export function workspacePath(root, requested) {
  const p=path.resolve(requested || path.join(root,"data"));
  const real=canonical(p);
  const inside=(dir,target)=>{
    const rel=path.relative(dir,target);
    return !rel || (!path.isAbsolute(rel) && rel!==".." && !rel.startsWith(".."+path.sep));
  };
  for (const dir of [path.resolve(root,"../data"),path.resolve(root,"../XA Charts Next")]) {
    if (inside(dir,p) || inside(canonical(dir),real)) throw Error("Protected XA Charts storage");
  }
  if (!requested && !inside(canonical(root),real)) throw Error("Workspace storage must be local to this installation");
  for (const base of ["workspace.sqlite","pine-publications.sqlite"]) {
    for (const suffix of ["","-shm","-wal","-journal"]) {
      const entry=lstatSync(path.join(real,base+suffix),{throwIfNoEntry:false});
      if (entry && (!entry.isFile() || entry.nlink!==1)) throw Error("Shared or linked database refused");
    }
  }
  return real;
}
