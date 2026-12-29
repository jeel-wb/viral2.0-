import "./quality.css";

const device = navigator as Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};
const cpu = device.hardwareConcurrency || 8;
const ram = device.deviceMemory || 8;
const url = new URL(location.href);
const modes = ["auto", "lite", "3d"];
let choice = url.searchParams.get("quality");
try {
  choice ??= localStorage.getItem("tvt-quality");
} catch {}
if (!choice || !modes.includes(choice)) choice = "auto";

export const lite = choice === "lite" || (choice === "auto" && !!device.connection?.saveData);
export const balanced = lite || (choice !== "3d" && (ram<=4 || cpu<=4 ||
  matchMedia("(pointer:coarse), (max-width:1100px)").matches));
export const adaptive = choice === "auto";
document.body.classList.toggle("balanced", balanced);
const picker = document.querySelector<HTMLSelectElement>("#quality")!;
picker.value = choice;
picker.options[0].text =
  "Auto · " + (lite ? "Motion" : balanced ? "Balanced 3D" : "3D");
picker.onchange = () => {
  try {
    localStorage.setItem("tvt-quality", picker.value);
  } catch {}
  url.searchParams.set("quality", picker.value);
  url.hash = "";
  location.replace(url.href);
};
