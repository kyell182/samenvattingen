const MEERREGELIG = /<summary>\s*(?:<strong>)?((?:(?!<\/summary>)[\s\S])*?)(?:<\/strong>)?\s*<\/summary>/g;

// Een <summary> over meerdere regels levert kruisende tags op; als apart blok rendert de markdown wel juist.
export function herstelSamenvattingen(markdown) {
  return markdown.replace(MEERREGELIG, (blok, inhoud) =>
    blok.includes('\n') ? `<summary>\n\n${inhoud.trim()}\n\n</summary>` : blok);
}
