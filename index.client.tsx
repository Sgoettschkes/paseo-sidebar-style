import type { PluginClientContext } from "@getpaseo/plugin/client";
import { PROJECT_ROW, railCss, SIDEBAR_CSS } from "./client/styles";
import { injectStyles } from "./client/web";

export default function contribute(_client: PluginClientContext) {
  return injectStyles(SIDEBAR_CSS, PROJECT_ROW, railCss);
}
