import type { DeviceInfo } from "../types/api";
import type { Translation } from "../i18n/I18nProvider";

export function formatDeviceDisplay(device: DeviceInfo | undefined, _: Translation) {
  if (!device) return undefined;
  return device.display_name || (device.mode === "gpu" ? `GPU (${device.device})` : device.mode.toUpperCase());
}
