globalThis.__demoRan = true;
export const meta = { title: "Counter demo" };
export function mount(root) { const button = document.createElement("button"); button.textContent = "Count 0"; let n = 0; button.onclick = () => { button.textContent = `Count ${++n}`; }; root.append(button); }
