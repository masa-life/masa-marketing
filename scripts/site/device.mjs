// Item 11: which call to action leads, decided in the browser from the user
// agent alone. Nothing is stored or sent. This function is inlined into the
// page as it is written here, so it stays ES5: no arrows, no let.
//
//   "ios"     iPhone (and iPad, if the launch build supports it): badge first
//   "desktop" web sign-up first, with the QR code beside it
//   "other"   Android and everything else: web sign-up, no badge
//
// iPadOS Safari reports itself as a Mac, so a Mac with touch points is an iPad.
export function masaDevice(ua, touchPoints, ipadSupported) {
  if (/iPhone|iPod/.test(ua)) return "ios";
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1)) return ipadSupported ? "ios" : "desktop";
  if (/Android|Mobi|Tablet|Silk|KAIOS/i.test(ua)) return "other";
  if (/Windows NT|Macintosh|X11|CrOS/.test(ua)) return "desktop";
  return "other";
}
