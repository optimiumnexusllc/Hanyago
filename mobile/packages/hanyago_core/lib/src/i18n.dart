import 'package:intl/intl.dart';

/// Traductions intégrées. fr = référence ; en = anglais.
/// ha (haoussa) et dje (zarma) : à remplir depuis mobile/i18n/*-a-traduire.csv,
/// traduits et relus par des locuteurs natifs. En attendant, le français s'affiche.
class T {
  static String lang = 'fr';
  static const _d = <String, Map<String, String>>{
    'fr': {
      'phone': 'Numéro de téléphone', 'continue': 'Continuer', 'code': 'Code reçu par SMS', 'verify': 'Valider',
      'where_to': 'Où allez-vous ?', 'pickup': 'Point de départ', 'dropoff': 'Destination', 'order': 'Commander',
      'searching': 'Recherche d’un chauffeur…', 'accepted': 'Votre chauffeur arrive', 'arrived': 'Votre chauffeur est là',
      'in_progress': 'En route', 'completed': 'Course terminée', 'no_driver': 'Aucun chauffeur disponible',
      'cancel': 'Annuler', 'retry': 'Réessayer', 'pin': 'Code de démarrage', 'share': 'Partager mon trajet',
      'sos': 'SOS', 'pay': 'Payer', 'rate': 'Notez votre course', 'history': 'Mes courses', 'logout': 'Se déconnecter',
      'go_online': 'Passer en ligne', 'go_offline': 'Passer hors ligne', 'accept': 'Accepter', 'decline': 'Refuser',
      'i_arrived': 'Je suis arrivé', 'start': 'Démarrer la course', 'finish': 'Terminer la course', 'wallet': 'Portefeuille',
      'earnings': 'Mes revenus', 'cash_received': 'J’ai reçu les espèces', 'payment_method': 'Paiement', 'promo': 'Code promo',
      'support': 'Assistance', 'profile': 'Mon profil', 'first_name': 'Prénom', 'last_name': 'Nom', 'save': 'Enregistrer',
    },
    // haoussa et zarma (Niger) : premières versions, à faire relire par des locuteurs natifs
    'ha': {
      'where_to': 'Ina za ka?', 'order': 'Nema', 'continue': 'Ci gaba', 'cancel': 'Soke', 'searching': 'Ana neman direba…',
      'completed': 'Tafiya ta ƙare', 'accept': 'Karɓa', 'decline': 'Ƙi', 'history': 'Tafiye-tafiyena', 'pay': 'Biya',
    },
    'en': {
      'phone': 'Phone number', 'continue': 'Continue', 'code': 'SMS code', 'verify': 'Verify', 'where_to': 'Where to?',
      'pickup': 'Pickup', 'dropoff': 'Destination', 'order': 'Request', 'searching': 'Finding a driver…',
      'accepted': 'Your driver is on the way', 'arrived': 'Your driver has arrived', 'in_progress': 'On the way',
      'completed': 'Trip completed', 'no_driver': 'No driver available', 'cancel': 'Cancel', 'retry': 'Retry',
      'pin': 'Start code', 'share': 'Share my trip', 'sos': 'SOS', 'pay': 'Pay', 'rate': 'Rate your trip',
      'history': 'My trips', 'logout': 'Log out', 'go_online': 'Go online', 'go_offline': 'Go offline',
      'accept': 'Accept', 'decline': 'Decline', 'i_arrived': 'I have arrived', 'start': 'Start trip',
      'finish': 'Complete trip', 'wallet': 'Wallet', 'earnings': 'Earnings', 'cash_received': 'Cash received',
      'payment_method': 'Payment', 'promo': 'Promo code', 'support': 'Support', 'profile': 'Profile',
      'first_name': 'First name', 'last_name': 'Last name', 'save': 'Save',
    },
  };
  static String t(String key) => _d[lang]?[key] ?? _d['fr']![key] ?? key;
}

String tr(String key) => T.t(key);

String formatMoney(int amount, String currency, [int decimals = 0]) {
  final v = decimals == 0 ? amount : amount / 100;
  final f = NumberFormat.decimalPattern('fr');
  final sym = (currency == 'XOF' || currency == 'XAF') ? 'FCFA' : currency;
  return '${f.format(v)} $sym';
}
