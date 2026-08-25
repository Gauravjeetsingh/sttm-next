export const updateSmartAppBannerMetaTags = ({
  appIdApple,
  appIdGoogle,
  appIconPath
}: {
  appIdApple: string,
  appIdGoogle: string,
  appIconPath: string
}) => {
  const appleItunesApp = document.querySelector<HTMLMetaElement>('meta[name="apple-itunes-app"]');
  const googlePlaystoreApp = document.querySelector<HTMLMetaElement>('meta[name="google-play-app"]');
  const appleItunesAppIcon = document.querySelector<HTMLLinkElement>('link[rel="android-touch-icon"]');
  const googlePlaystoreAppIcon = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');

  if (appleItunesApp) appleItunesApp.content = `app-id=${appIdApple}`;
  if (googlePlaystoreApp) googlePlaystoreApp.content = `app-id=${appIdGoogle}`;
  if (appleItunesAppIcon) appleItunesAppIcon.href = appIconPath;
  if (googlePlaystoreAppIcon) googlePlaystoreAppIcon.href = appIconPath;
}
