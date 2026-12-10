# Traductions en haoussa et en zarma

Le haoussa est la langue la plus parlée au Niger ; le zarma domine à Niamey et dans l'Ouest. L'app propose donc les deux.

- `haoussa-a-traduire.csv` et `zarma-a-traduire.csv` (ouvrables dans Excel) contiennent les 59 phrases des apps, avec le français de référence.
- Faites traduire chaque fichier par un locuteur natif, puis relire par un second.
- Testez les phrases auprès de chauffeurs de taxi-moto (« kabou-kabou ») : le vocabulaire courant prime sur la langue littéraire.
- Reportez ensuite les traductions dans `packages/hanyago_core/lib/src/i18n.dart` (sections `'ha'` et `'dje'`).

Aucune traduction automatique n'a été intégrée : une phrase fausse dans l'app nuit plus à la confiance qu'une phrase en français.
