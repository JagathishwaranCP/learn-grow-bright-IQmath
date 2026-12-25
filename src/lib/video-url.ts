export function youtubeIdFromUrl(url: string) {
  if (!url) return null;
  const match = url.match(/^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/);
  const id = match?.[2];
  return id && id.length === 11 ? id : null;
}

export function driveEmbedUrlFromUrl(url: string) {
  if (!url || !url.includes("drive.google.com")) return null;
  return url.replace(/\/view.*/, "/preview").replace(/\/edit.*/, "/preview");
}

export function isVideoUrl(url: string) {
  return Boolean(youtubeIdFromUrl(url) || driveEmbedUrlFromUrl(url));
}
