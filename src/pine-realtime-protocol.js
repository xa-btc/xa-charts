export const realtimePineLimits = Object.freeze({
  sessions: 2, heapMiB: 256, timeoutMs: 30000, inputBytes: 4 * 1024 * 1024,
  outputBytes: 512 * 1024, diagnosticBytes: 64 * 1024, restoreBatch:128,
});

export function encodeFrame(message, limit) {
  const json = JSON.stringify(message);
  if (Buffer.byteLength(json) > limit) throw Error("Realtime Pine frame exceeds its byte limit");
  return json + "\n";
}

// Pipes can split a UTF-8 character or combine frames. Bound the raw bytes
// before decoding or parsing a complete message.
export async function* readFrames(stream, limit, frameLimit) {
  let parts = [], length = 0;
  const decoder = new TextDecoder("utf-8", {fatal:true});
  for await (const chunk of stream) {
    let offset = 0;
    while (offset < chunk.length) {
      const newline = chunk.indexOf(10,offset);
      const end = newline < 0 ? chunk.length : newline;
      length += end - offset;
      if (length > limit) throw Error("Realtime Pine frame exceeds its byte limit");
      parts.push(chunk.subarray(offset,end));
      if (newline < 0) break;
      const data = Buffer.concat(parts,length);
      parts = []; length = 0;
      let message;
      try { message = JSON.parse(decoder.decode(data)); }
      catch { throw Error("Invalid realtime Pine protocol frame"); }
      if (frameLimit && data.length > frameLimit(message)) throw Error("Realtime Pine frame exceeds its byte limit");
      yield message;
      offset = newline + 1;
    }
  }
  if (length) throw Error("Incomplete realtime Pine protocol frame");
}
