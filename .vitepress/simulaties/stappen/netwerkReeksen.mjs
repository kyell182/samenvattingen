// Stappenreeksen bij de lessen Enterprise Networking. Elke stap: [van, naar, bericht, uitleg].
export const NETWERK_REEKSEN = {
  'hsrp-failover': {
    titel: 'Klik door een HSRP-failover',
    partijen: ['PC', 'MLS-1', 'MLS-2'],
    stappen: [
      [1, 2, 'hello: ik ben active, priority 110', 'De twee switches sturen elkaar om de paar seconden een hello.'],
      [0, 1, 'pakket naar 172.16.20.1', 'De pc kent alleen het virtuele adres. MLS-1 beantwoordt het.'],
      [1, 2, 'MLS-1 valt uit: geen hello meer', 'MLS-2 wacht tot de hold-tijd verstreken is.'],
      [2, 0, 'ik ben nu 172.16.20.1', 'MLS-2 neemt het virtuele IP-adres en MAC-adres over. De switches leren de nieuwe poort.'],
      [0, 2, 'pakket naar 172.16.20.1', 'Op de pc is niets veranderd. Er ging hoogstens kort verkeer verloren.'],
      [1, 2, 'MLS-1 is terug, priority 110', 'Met preempt neemt MLS-1 de active rol opnieuw. Zonder preempt blijft MLS-2 active.'],
    ],
  },
  'vpn-pakket': {
    titel: 'Volg een aanvraag door de VPN',
    partijen: ['Laptop thuis', 'VPN-gateway', 'Intranet'],
    stappen: [
      [0, 1, 'aanmelden met account en MFA', 'Eerst bewijst de gebruiker wie die is. Daarna komt de tunnel op.'],
      [0, 1, 'versleuteld: [buitenste header | intern pakket]', 'Het interne pakket zit ingepakt. Onderweg zijn alleen de publieke adressen zichtbaar.'],
      [1, 2, 'uitgepakt pakket naar 172.16.40.10', 'De gateway ontsleutelt, controleert het beleid en stuurt door over het gewone netwerk.'],
      [2, 1, 'antwoord', 'De server moet de terugweg kennen: een route naar het VPN-adres.'],
      [1, 0, 'versleuteld antwoord', 'De gateway pakt het antwoord weer in voor de laptop.'],
    ],
  },
  'oidc-login': {
    titel: 'Aanmelden met OpenID Connect',
    partijen: ['Browser', 'Applicatie', 'Identity provider'],
    stappen: [
      [0, 1, 'open de app', 'Sam opent het portaal; de app heeft nog geen sessie.'],
      [1, 0, 'redirect + state, nonce', 'De app stuurt de browser naar de identity provider en onthoudt state en nonce.'],
      [0, 2, 'authorization request', 'De browser vraagt aanmelding met client ID, redirect URI en scopes.'],
      [2, 0, 'loginpagina en MFA', 'Alleen de identity provider ziet het wachtwoord en de tweede factor.'],
      [2, 0, 'redirect met code', 'Na de policycontrole gaat de browser met een korte, eenmalige code terug naar de redirect URI.'],
      [0, 1, 'code en state', 'De app controleert of state bij deze browser hoort.'],
      [1, 2, 'code + client secret', 'Rechtstreeks van server naar server: de code wordt ingewisseld.'],
      [2, 1, 'ID token, access token', 'De app controleert handtekening, issuer, audience, tijd en nonce.'],
      [1, 0, 'eigen sessiecookie', 'De app maakt haar eigen sessie, los van die van de identity provider.'],
    ],
  },
  'forward-auth': {
    titel: 'Forward auth: van geen sessie tot toegang',
    partijen: ['Browser', 'Traefik', 'Outpost', 'Backend'],
    stappen: [
      [0, 1, 'GET monitoring', 'Kim opent het dashboard zonder geldige sessie.'],
      [1, 2, 'mag dit door?', 'De middleware vraagt het aan de outpost, voor de backend iets ziet.'],
      [2, 1, 'login nodig', 'Er is geen sessie voor deze provider.'],
      [1, 0, 'redirect naar Authentik', 'De browser gaat aanmelden; de backend ziet nooit het wachtwoord.'],
      [0, 2, 'callback na login', 'Via het speciale outpostpad komt de browser terug en krijgt een cookie.'],
      [0, 1, 'GET monitoring', 'De browser probeert opnieuw, nu met sessie.'],
      [1, 2, 'mag dit door?', 'De outpost controleert sessie en bindings.'],
      [2, 1, 'allow + identity-headers', 'Bij deny stopt het hier en bereikt niets de backend.'],
      [1, 3, 'verzoek + headers', 'Traefik stuurt het oorspronkelijke verzoek met de bevestigde headers door.'],
      [3, 0, 'pagina', 'Het antwoord gaat terug naar de browser.'],
    ],
  },
};
