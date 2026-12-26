export function activeNameKey(){
  const id=typeof location==="object"?new URLSearchParams(location.search).get("detached"):null;
  return id&&/^[a-f0-9-]{36}$/.test(id)?"xa.next.window."+id+".name":"xiew.activeName"
}
function activeInputProfile(){
  const key=activeNameKey();
  return localStorage.getItem(key)||(key==="xiew.activeName"?"":localStorage.getItem(key+".backup")||"");
}
export function inputKey(id, tile, workspace = activeInputProfile()) {
  return tile == null ? "xiew.inputs/" + id : "xiew.tileInputs/" + JSON.stringify([workspace,tile,id]);
}
// The workspace preset affects display only. Preserve explicit user overrides.
export function isDivergence(id) { return id?.endsWith("[n8AGnIZd].pine"); }
export function storedInputs(id, tile, workspace) {
  try {
    const saved=JSON.parse(localStorage.getItem(inputKey(id,tile,workspace)) ?? localStorage.getItem(inputKey(id)) ?? "{}");
    if(id==="XA/Candle Percentage Range.pine"&&(Object.keys(saved).some(k=>/^in_\d+$/.test(k)&&(Number(k.slice(3))>5||typeof saved[k]==="boolean"&&k!=="in_3")))){
      const enabled=Array.from({length:100},(_,i)=>i+1).filter(n=>saved["in_"+(n-1)]!==false);
      return {in_0:enabled[0]??1,in_1:enabled.at(-1)??100,...(saved.in_101&&{in_2:saved.in_101})};
    }
    if (isDivergence(id)) return {in_3:"Don't Show",in_24:"#ffeb3bff",in_32:1,...saved};
    return saved;
  } catch { return {}; }
}
export function pineInputControl(field, value, onChange) {
  const label = document.createElement("label");
  label.textContent = field.title || field.varId || field.name;
  if (field.tooltip) label.title = field.tooltip;
  if (field.type==="color" && /^#[a-f0-9]{6}([a-f0-9]{2})?$/i.test(value)) {
    const picker=document.createElement("input"), opacity=document.createElement("input");
    picker.type="color";
    picker.value=value.slice(0,7);
    picker.setAttribute("aria-label",label.textContent);
    opacity.type="range";
    opacity.max=255;
    opacity.value=parseInt(value.slice(7)||"ff",16);
    opacity.setAttribute("aria-label",label.textContent+" opacity");
    picker.oninput=opacity.oninput=()=>onChange(picker.value+Number(opacity.value).toString(16).padStart(2,"0"));
    label.append(picker,opacity);
    return label;
  }
  const numeric = ["int", "float", "price", "time"].includes(field.type);
  const element = document.createElement(field.options?.length ? "select" :
    field.type === "text_area" ? "textarea" : "input");
  element.setAttribute("aria-label", label.textContent);
  if (field.options?.length) {
    for (const option of field.options) element.add(new Option(option, option));
    for(const [key,title] of field.linked??[])element.add(new Option(title,key));
    if(field.type==="source"&&String(value).startsWith("@xa.source/v1/")&&![...element.options].some(o=>o.value===value))
      element.add(new Option("Missing source · choose another",value));
  } else if (element.tagName === "INPUT") {
    element.type = field.type === "bool" ? "checkbox" : numeric ? "number" : "text";
    if (numeric) {
      element.required = true;
      element.step = field.step ?? (["int", "time"].includes(field.type) ? 1 : "any");
      const min = field.minval ?? field.min, max = field.maxval ?? field.max;
      if (min != null) element.min = min;
      if (max != null) element.max = max;
    }
  }
  if (element.type === "checkbox") element.checked = value === true || value === "true";
  else element.value = value ?? "";
  element.onchange = () => {
    if (!element.reportValidity()) return;
    const next = element.type === "checkbox" ? element.checked : numeric ? Number(element.value) : element.value;
    onChange(next);
  };
  label.append(element);
  return label;
}
