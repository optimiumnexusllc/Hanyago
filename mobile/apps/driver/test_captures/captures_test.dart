// Captures d'écran de l'app chauffeur, produites dans la CI :
//   flutter test --update-goldens test_captures
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sondaa_core/sondaa_core.dart';
import 'package:sondaa_driver/screens/more_screen.dart';
import 'package:sondaa_driver/widgets/dashboard.dart';
import 'fonts.dart';

final _brand = Branding.fromJson({'appName': 'Sondaa', 'primaryColor': '#F07A12', 'secondaryColor': '#FFC247'});

// configuration de marque de démonstration (services de proximité activés, comme au Niger)
final _config = TenantConfig.fromJson({
  'slug': 'sondaa-ne',
  'name': 'Sondaa Niger',
  'currency': 'XOF',
  'phonePrefix': '+227',
  'branding': {'appName': 'Sondaa', 'primaryColor': '#F07A12', 'secondaryColor': '#FFC247'},
  'paymentMethods': [],
  'cities': [],
  'features': {
    'saleLinks': true, 'catalog': true, 'lines': true, 'freightExchange': true, 'school': true,
    'seasonal': true, 'relayPoints': true, 'rewards': true, 'ussd': true, 'driverFinance': true,
  },
});

/// Écran de démarrage, animation terminée (le logotype est une image : chargée avant la capture)
Future<void> _splash(WidgetTester tester, String name, {bool driver = false}) async {
  tester.view.physicalSize = const Size(1080, 2340);
  tester.view.devicePixelRatio = 3;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(MaterialApp(debugShowCheckedModeBanner: false, theme: brandTheme(_brand), home: AnimatedSplash(driver: driver)));
  await tester.runAsync(() async {
    final ctx = tester.element(find.byType(AnimatedSplash));
    await precacheImage(const AssetImage('assets/brand/wordmark.png', package: 'sondaa_core'), ctx);
  });
  await tester.pump(const Duration(seconds: 2));
  await expectLater(find.byType(MaterialApp), matchesGoldenFile('captures/$name.png'));
}

void main() {
  setUpAll(loadCaptureFonts);

  testWidgets('bandeau du chauffeur : priorité, gains, courses', (tester) async {
    tester.view.physicalSize = const Size(1080, 2340);
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(MaterialApp(
      debugShowCheckedModeBanner: false,
      theme: brandTheme(_brand),
      home: Scaffold(
        appBar: AppBar(title: const Text('En ligne')),
        body: Container(
          color: Palette.night2,
          padding: const EdgeInsets.all(12),
          child: Column(children: [
            DriverDashboard(branding: _brand, online: true, priorityPoints: 6, todayEarnings: 18500, todayRides: 7, currency: 'XOF', onPriority: () {}, onEarnings: () {}),
            const SizedBox(height: 12),
            DriverDashboard(branding: _brand, online: false, priorityPoints: -3, todayEarnings: 0, todayRides: 0, currency: 'XOF', onPriority: () {}, onEarnings: () {}),
          ]),
        ),
      ),
    ));
    await tester.pump(const Duration(milliseconds: 300));
    await expectLater(find.byType(MaterialApp), matchesGoldenFile('captures/chauffeur-bandeau.png'));
  });

  testWidgets('démarrage chauffeur', (tester) async {
    await _splash(tester, 'chauffeur-demarrage', driver: true);
  });

  testWidgets('plus de services chauffeur', (tester) async {
    tester.view.physicalSize = const Size(1080, 2340);
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(MaterialApp(debugShowCheckedModeBanner: false, theme: brandTheme(_brand), home: MoreScreen(config: _config)));
    await tester.pump(const Duration(milliseconds: 300));
    await expectLater(find.byType(MaterialApp), matchesGoldenFile('captures/chauffeur-plus-de-services.png'));
  });
}
