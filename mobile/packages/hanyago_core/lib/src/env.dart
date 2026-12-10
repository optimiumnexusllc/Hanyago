/// Paramètres fixés à la compilation de chaque marque (white label) :
///   flutter build apk --flavor hanyago --dart-define=TENANT_SLUG=hanyago-ne --dart-define=API_URL=https://api.hanyago.ne
class Env {
  static const tenantSlug = String.fromEnvironment('TENANT_SLUG', defaultValue: 'hanyago-ne');
  static const apiUrl = String.fromEnvironment('API_URL', defaultValue: 'http://10.0.2.2:3000');
}
