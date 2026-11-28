import type { BrowserBrandVersion, BrowserDescription } from "../metrics/index.js";
interface HighEntropyValues {
  readonly fullVersionList?: readonly BrowserBrandVersion[];
}
interface UserAgentData {
  getHighEntropyValues(hints: readonly string[]): Promise<HighEntropyValues>;
}
async function readFullVersionList(userAgentData: UserAgentData): Promise<readonly BrowserBrandVersion[] | null> {
  try {
    const values = await userAgentData.getHighEntropyValues(["fullVersionList"]);
    return values.fullVersionList?.map(({ brand, version }) => ({ brand, version })) ?? null;
  } catch {
    return null;
  }
}
export async function describeBrowser(): Promise<BrowserDescription> {
  const userAgent = navigator.userAgent;
  if (!("userAgentData" in navigator)) {
    return { userAgent, fullVersionList: null };
  }
  const fullVersionList = await readFullVersionList(navigator.userAgentData as UserAgentData);
  return { userAgent, fullVersionList };
}
