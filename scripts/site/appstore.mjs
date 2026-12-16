// The one place an App Store link is built. Every link on masa.life carries a
// campaign token (`ct`) from the allowed list, so App Store Connect can tell
// the hero badge from the nav link from the QR code. Flyers and Instagram use
// their own tokens (README, "App Store links"); they are allowed here too so
// a link for them can be printed with `node scripts/site/render.mjs --link <ct>`.
export function allowedCampaigns(cfg) {
  return [...cfg.appStore.siteCampaigns, ...cfg.appStore.offSiteCampaigns];
}

export function appStoreLink(cfg, ct) {
  const { appId, providerToken } = cfg.appStore;
  if (!allowedCampaigns(cfg).includes(ct)) {
    throw new Error(`App Store campaign "${ct}" is not on the allowed list in site.config.json`);
  }
  if (!/^\d+$/.test(appId)) throw new Error("appStore.appId is not set (a number from App Store Connect)");
  if (!/^[A-Za-z0-9_-]+$/.test(providerToken)) throw new Error("appStore.providerToken is not set");
  return `https://apps.apple.com/app/id${appId}?pt=${providerToken}&ct=${ct}`;
}
