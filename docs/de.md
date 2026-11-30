# Ontario electricity rates

Stromtarife des Ontario Energy Board (OEB): zeitvariabler Tarif (TOU), Ultraniedrig nachts (ULO) und Stufentarif, mit dem Feiertagskalender Ontarios, von dem das TOU-Zeitschema abhängt. Alles wird lokal berechnet, kein Konto nötig.

## Installation

1. Öffne in Gladys **Integrationen** und den Store für externe Integrationen.
2. Suche **Ontario electricity rates** und klicke auf **Installieren**.
3. Warte, bis der Container gestartet ist, öffne dann **Erkennung** und füge das Gerät **Ontario electricity rates** hinzu.

## Konfiguration

Das OEB legt die Preise (Cent pro kWh) fest und passt sie etwa jedes Jahr zum 1. November an. Die Standardwerte sind die Preise vom 1. November 2025: prüfe sie auf der [OEB-Website](https://www.oeb.ca/consumer-information-and-protection/electricity-rates) und ändere sie im Tab **Konfiguration**. Zeitfenster (TOU: Spitze 7-11 und 17-19 Uhr, mittel 11-17, Neben 19-7, Wochenenden und Feiertage; ULO: ultraniedrig 23-7, Spitze 16-21 an Werktagen) und Feiertage (Neujahr, Family Day, Karfreitag, Victoria Day, Canada Day, Labour Day, Thanksgiving, Weihnachten, Boxing Day) sind in Ontario-Zeit integriert.

## Nutzung

Das Gerät veröffentlicht jede Minute: TOU-Preis und -Zeit, ULO-Preis und -Zeit, die Preise von Stufe 1 und 2 (in $/kWh) und die Tagesart (Werktag, Wochenende oder Feiertag). Die Zeiten heißen `off_peak`, `mid_peak`, `on_peak`, `ultra_low` und `weekend_off_peak`. Der Stufentarif wechselt ab 1000 kWh im Monat im Winter (November bis April) bzw. 600 kWh im Sommer zu Stufe 2.

## Szenen und Dashboards

- **Auslöser** _Tarifzeit gewechselt_: wird ausgelöst, wenn die Zeit des TOU- oder ULO-Tarifs wechselt; Filter auf Tarif und neue Zeit; Variablen: Tarif, Zeit, vorherige Zeit, Preis (¢/kWh).
- **Aktion** _Aktuellen Tarif lesen_: liefert Zeit und Preis eines Tarifs, die nächste Zeit und die Minuten bis dahin.
- **Widget** _Tarife Ontario_: aktuelle TOU- und ULO-Preise und -Zeiten sowie der nächste TOU-Wechsel.
