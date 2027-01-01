# Hoofdstuk 2: Switching en routing

Uitgebreide uitleg staat in [les 2](../lessen/Les%202%20-%20Switching%20en%20routing.md).

## 1. Redundantie en loops

Dubbele links vermijden een **single point of failure**, maar geven op laag 2 loops: frames blijven rondgaan (broadcast storm).

## 2. Spanning Tree

| Begrip | Betekenis |
| --- | --- |
| root bridge | laagste bridge ID (priority, dan MAC) |
| root port | beste pad naar de root |
| designated port | stuurt door op een segment |
| geblokkeerde poort | reserve, voorkomt de loop |

Kies de root zelf (`root primary` en `root secondary`). **PortFast** en **BPDU Guard** horen op poorten naar eindtoestellen.

## 3. EtherChannel

Meerdere fysieke links als **een** logische link: meer capaciteit en geen STP-blokkade ertussen. Gebruik **LACP**; alle leden hebben dezelfde instellingen. Een enkele stroom gebruikt een link.

## 4. Routing tussen VLAN's en gateway

Een **SVI** op een multilayer switch is de gateway van een VLAN. Met **HSRP** delen twee toestellen een virtueel IP: een is active, een standby. Laat HSRP-active en STP-root op hetzelfde toestel vallen.

**Probeer zelf.** Op de site kan je dit hieronder zelf uitproberen.

<StappenSpeler reeks="hsrp-failover" />

## 5. OSPF

| Begrip | Betekenis |
| --- | --- |
| area 0 | backbone, alle areas hangen eraan |
| ABR | router op de grens van areas |
| cost | lager is beter, hangt af van bandbreedte |
| passive interface | netwerk adverteren zonder buren te zoeken |

Buren moeten overeenkomen in area, subnet, timers en authenticatie.

## Test jezelf

<details><summary>1. Waarom is STP nodig bij dubbele links?</summary>Een ethernetframe heeft geen TTL, dus in een lus blijft het eindeloos rondgaan.</details>
<details><summary>2. Hoe wordt de root bridge gekozen?</summary>De laagste priority wint; bij gelijke priority het laagste MAC-adres.</details>
<details><summary>3. Wat levert EtherChannel op tegenover twee losse links?</summary>STP ziet een link, dus beide worden gebruikt.</details>
<details><summary>4. Wat gebeurt er met de PC als de HSRP-active uitvalt?</summary>Niets aan de instellingen: de standby neemt het virtuele IP over.</details>
<details><summary>5. Waarom zet je passive-interface op een gebruikers-VLAN?</summary>Daar horen geen routers te zitten; zo stuur je er geen hello's en kan niemand zich als buur aanmelden.</details>
