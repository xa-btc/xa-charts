export async function resolvePineImport(path, script = "", libraries) {
  if (libraries && Object.hasOwn(libraries, path)) return libraries[path];
  const response = await fetch("/api/pine-library?" + new URLSearchParams({path, script}));
  if (!response.ok) throw Error("Unable to load Pine library " + path);
  return (await response.json()).source;
}
