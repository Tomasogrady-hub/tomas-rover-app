// The web app address from Apps Script (Deploy > New deployment). It ends in /exec.
// It is safe to publish: nothing can be read from it without the passcode.
// While it is empty, the app asks for the address on first sign-in and remembers it on that device.
window.APP_CONFIG = { backend: '' };
