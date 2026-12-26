export const muteKey="xa.alertMuteUntil";
export function mutedUntil(){
  const until=Number(localStorage.getItem(muteKey));
  return until>Date.now()?until:0;
}

// The stored ID is also the opt-in flag. Tabs share it under a Web Lock so a
// burst of scanner events produces one desktop notification per browser profile.
const cursorKey = "xiew.desktopAlertThrough";

export function desktopAlerts(button, readPage, onOpen, onSettingChange) {
  const supported = window.isSecureContext && typeof window.Notification === "function" && Boolean(navigator.locks);
  const enabled = () => supported && Notification.permission === "granted" && localStorage.getItem(cursorKey) !== null;
  let baseline, latest, busy = false;

  function reset() {
    baseline = undefined;
    latest = undefined;
  }

  function render() {
    button.hidden = !supported;
    if (!supported) return;
    const denied = Notification.permission === "denied";
    button.disabled = busy || denied;
    button.textContent = denied ? "Desktop alerts blocked" : "Desktop alerts";
    button.setAttribute("aria-pressed",String(enabled()));
    button.title = denied ? "Allow notifications in the browser's site settings to enable desktop alerts." :
      (enabled() ? "Turn off desktop alerts for this browser" : "Show new alerts while this workspace is open");
  }
  render();
  button.onclick = async () => {
    const turnOn = !enabled();
    let failure;
    busy = true;
    render();
    try {
      if (turnOn && Notification.permission !== "granted" && await Notification.requestPermission() !== "granted") return;
      await navigator.locks.request(cursorKey,async () => {
        if (turnOn) {
          if (enabled()) return;
          const {events} = await readPage();
          baseline = events[0]?.id || 0;
          localStorage.setItem(cursorKey,String(baseline));
        } else localStorage.removeItem(cursorKey);
      });
    } catch (error) {
      failure = error;
    } finally {
      busy = false;
      render();
      if (failure) {
        button.title = failure.message;
        button.textContent = "Desktop alerts · Retry";
      }
      onSettingChange();
    }
    if (turnOn && latest && enabled()) observe(latest.page,latest.installation);
  };
  addEventListener("storage",event => {
    if (event.key === cursorKey || event.key === null) {
      if (event.oldValue != null && event.newValue != null && Number(event.newValue) < Number(event.oldValue))
        baseline = Math.min(baseline ?? Infinity,Number(event.newValue));
      render();
      onSettingChange();
    }
  });
  addEventListener("focus",() => { render(); onSettingChange(); });
  function observe(page, installation) {
    const newest = page.events[0], id = newest?.id ?? 0, first = baseline === undefined;
    const previous = latest?.page.events[0]?.id ?? 0;
    latest = {page,installation};
    // Establish this tab's baseline from its first page. Reopening the
    // workspace after an absence should not notify for old scanner history.
    if (first) baseline = id;
    if (!enabled()) return;
    const shared = Number(localStorage.getItem(cursorKey));
    const checkDatabase = shared > id && (first || id < previous);
    if (!checkDatabase && (first || id <= Math.max(baseline,shared))) return;
    navigator.locks.request(cursorKey,async () => {
      if (!enabled()) return;
      let cursor = Number(localStorage.getItem(cursorKey));
      // An older response from another tab or a cleared view can show lower
      // IDs. Verify the unrestricted latest page under the lock before
      // accepting a rollback of the database behind this browser origin.
      if (checkDatabase && cursor > id) {
        const current = (await readPage()).events[0]?.id ?? 0;
        if (current < cursor && enabled()) {
          localStorage.setItem(cursorKey,String(current));
          cursor = current;
          baseline = Math.min(baseline ?? current,current);
        }
      }
      const through = Math.max(cursor,baseline ?? id);
      if (!enabled() || !newest || through >= id) return;
      const group = page.events.filter(e => e.id > through);
      const name = installation || "XA Charts";
      const title = group.length > 1 ? name + " · New alerts" : name + " · " + newest.venue + " " + newest.pair;
      const market = newest.venue + " " + newest.pair + (newest.interval ? " · " + newest.interval + "m" : "");
      // Browser audio controls the volume. A system chime would bypass the master.
      const notification = new Notification(title,{body:(group.length > 1 || newest.interval ? market + "\n" : "") + newest.message,
        tag:"xiew-alert-" + newest.id,timestamp:newest.time,silent:true});
      notification.onclick = () => { window.focus(); onOpen(newest.id); notification.close(); };
      localStorage.setItem(cursorKey,String(newest.id));
    }).catch(error => {
      button.title = error.message;
      button.textContent = "Desktop alert unavailable";
    });
  }
  return {enabled,observe,reset};
}

// HTTP/1.1 tabs on the same origin share a small connection pool. Elect one
// tab to hold the stream and pass its committed event IDs to the other tabs.
export function sharedAlertStream(onEventId, browser = window) {
  const key = "xiew.alertStream";
  let session;
  function stop() {
    if (!session) return;
    session.controller.abort();
    session.channel.close();
    session = undefined;
  }
  function start() {
    if (session || !browser.EventSource || !browser.BroadcastChannel || !browser.navigator.locks) return;
    let channel;
    try { channel = new browser.BroadcastChannel(key); }
    catch { return; } // The regular workspace poll still reads the log.
    const controller = new AbortController(), signal = controller.signal;
    const closed = new Promise(resolve => signal.addEventListener("abort",resolve,{once:true}));
    session = {controller,channel};
    let latestId;
    channel.onmessage = ({data}) => {
      if (signal.aborted) return;
      if (data === null && latestId !== undefined) channel.postMessage(latestId);
      if (Number.isSafeInteger(data) && data >= 0) onEventId(data);
    };
    browser.navigator.locks.request(key,{signal},async () => {
      if (signal.aborted) return;
      const source = new browser.EventSource("/api/log/stream");
      try {
        source.onmessage = ({data}) => {
          const id = Number(data);
          if (signal.aborted || !Number.isSafeInteger(id) || id < 0) return;
          latestId = id;
          channel.postMessage(id);
          onEventId(id);
        };
        await closed;
      } finally { source.close(); }
    }).catch(() => {
      if (!signal.aborted) stop();
    });
    channel.postMessage(null); // Ask the current leader for its most recent ID.
  }
  return {start,stop,get active() { return Boolean(session); }};
}
