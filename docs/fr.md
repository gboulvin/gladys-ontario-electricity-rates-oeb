# Ontario electricity rates

Tarifs d'électricité de la Commission de l'énergie de l'Ontario (OEB) : heures de consommation (TOU), ultra-bas la nuit (ULO) et paliers, avec le calendrier des jours fériés ontariens dont dépend la grille TOU. Tout est calculé en local, sans compte.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le magasin des intégrations externes.
2. Cherchez **Ontario electricity rates** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur, puis ouvrez **Découverte** et ajoutez l'appareil **Ontario electricity rates**.

## Configuration

L'OEB fixe les prix (en cents par kWh) et les révise environ chaque 1er novembre. Les valeurs par défaut sont celles du 1er novembre 2025 : vérifiez-les sur le [site de l'OEB](https://www.oeb.ca/consumer-information-and-protection/electricity-rates) et modifiez-les dans l'onglet **Configuration**. Les plages horaires (TOU : pointe 7-11 et 17-19, intermédiaire 11-17, creuses 19-7, week-ends et jours fériés ; ULO : ultra-bas 23-7, pointe 16-21 en semaine) et les jours fériés (Jour de l'An, Fête de la famille, Vendredi saint, Journée de la Reine, fête du Canada, fête du Travail, Action de grâce, Noël, lendemain de Noël) sont intégrés, à l'heure de l'Ontario.

## Utilisation

L'appareil publie chaque minute : le prix et la période TOU, le prix et la période ULO, les prix des paliers 1 et 2 (en $/kWh) et le type de jour (semaine, week-end ou férié). Les périodes sont `off_peak`, `mid_peak`, `on_peak`, `ultra_low` et `weekend_off_peak`. Le tarif à paliers passe au palier 2 au-delà de 1000 kWh par mois en hiver (novembre à avril) et 600 kWh en été.

## Scènes et tableaux de bord

- **Déclencheur** _Changement de période tarifaire_ : se déclenche quand la période du tarif TOU ou ULO change ; filtres sur le tarif et la nouvelle période ; variables : tarif, période, période précédente, prix (¢/kWh).
- **Action** _Lire le tarif actuel_ : renvoie la période et le prix actuels d'un tarif, la prochaine période et les minutes avant son début.
- **Widget** _Tarifs de l'Ontario_ : prix et périodes TOU et ULO actuels et prochain changement TOU.
