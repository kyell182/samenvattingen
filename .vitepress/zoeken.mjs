const vertalingen = {
  button: { buttonText: 'Zoeken', buttonAriaLabel: 'Zoeken' },
  modal: {
    displayDetails: 'Toon details',
    resetButtonTitle: 'Wissen',
    noResultsText: 'Niets gevonden voor',
    footer: { selectText: 'openen', navigateText: 'bladeren', closeText: 'sluiten' },
  },
};

export const zoekOpties = {
  provider: 'local',
  options: {
    translations: vertalingen,
    // De volledige samenvatting zou elk resultaat dubbel tonen.
    async _render(bron, env, md) {
      const html = md.render(bron, env);
      return env.relativePath.includes('volledige samenvatting') ? '' : html;
    },
  },
};
