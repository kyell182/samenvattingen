// Afbeeldingen en schema's werken niet in een oefenkaart; daarvoor is er de link naar de uitleg.
export function vereenvoudigVoorKaart(markdown) {
  return markdown
    .replace(/```mermaid[\s\S]*?```/g, '*(zie het schema in de uitleg)*')
    .replace(/!\[[^\]]*\]\([^)]*\)|<img[^>]*>/g, '*(zie de afbeelding in de uitleg)*')
    .replace(/\[([^\]]+)\]\((?!https?:)[^)]*\)/g, '$1');
}
