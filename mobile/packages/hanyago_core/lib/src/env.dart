/// Paramètres fixés à la compilation de chaque marque (white label) :
///   flutter build apk --flavor hanyago --dart-define=TENANT_SLUG=hanyago-ne --dart-define=API_URL=https://api.hanyago.ne
class Env {
  static const tenantSlug = String.fromEnvironment('TENANT_SLUG', defaultValue: 'hanyago-ne');
  static const apiUrl = String.fromEnvironment('API_URL', defaultValue: 'http://10.0.2.2:3000');
  /// Lien qui ouvre l'app chauffeur de la marque depuis l'app client : <marque>-driver://open
  /// (même construction dans scripts/prepare-native.sh, à partir de TENANT_SLUG)
  static const driverScheme = '$tenantSlug-driver';
}
