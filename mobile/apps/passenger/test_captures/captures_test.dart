// Captures d'écran de l'app client, produites dans la CI :
//   flutter test --update-goldens test_captures
// Les images (test_captures/captures/*.png) servent au README et à la relecture des interfaces.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hanyago_core/hanyago_core.dart';
import 'package:hanyago_passenger/screens/account_screen.dart';
import 'package:hanyago_passenger/screens/driver_join_screen.dart';
import 'package:hanyago_passenger/widgets/home_widgets.dart';
import 'fonts.dart';

final _brand = Branding.fromJson({'appName': 'HanyaGo', 'primaryColor': '#F07A12', 'secondaryColor': '#FFC247'});

Future<void> _shot(WidgetTester tester, String name, Widget body, {String? title}) async {
  tester.view.physicalSize = const Size(1080, 2340);
  tester.view.devicePixelRatio = 3;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(MaterialApp(
    debugShowCheckedModeBanner: false,
    theme: brandTheme(_brand),
    home: Scaffold(appBar: title == null ? null : AppBar(title: Text(title)), body: body),
  ));
  await tester.pump(const Duration(milliseconds: 600));
  await expectLater(find.byType(MaterialApp), matchesGoldenFile('captures/$name.png'));
}

void main() {
  setUpAll(loadCaptureFonts);

  testWidgets('accueil : services, « Où allons-nous ? », lieux', (tester) async {
    await _shot(
      tester,
      'client-accueil',
      Align(
        alignment: Alignment.bottomCenter,
        child: Container(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
          decoration: const BoxDecoration(color: Palette.surface, borderRadius: BorderRadius.vertical(top: Radius.circular(28))),
          child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            ServiceTiles(
              accent: _brand.primary,
              selected: 'ride',
              onTap: (_) {},
              tiles: const [
                ServiceTileData('ride', 'Course', Icons.local_taxi, subtitle: 'à partir de 4 min'),
                ServiceTileData('delivery', 'Livraison', Icons.inventory_2, subtitle: 'Colis en ville'),
                ServiceTileData('moving', 'Déménagement', Icons.chair_alt),
                ServiceTileData('freight', 'Fret', Icons.local_shipping),
                ServiceTileData('more', 'Plus', Icons.apps),
              ],
            ),
            const SizedBox(height: 12),
            WhereToBar(label: 'Où allons-nous ?', onTap: () {}, accent: _brand.primary),
            const SizedBox(height: 4),
            PlaceRow(icon: Icons.home, title: 'Maison', subtitle: 'Plateau, Niamey', onTap: () {}),
            PlaceRow(icon: Icons.work, title: 'Travail', subtitle: 'Boulevard de la République, Niamey', onTap: () {}),
            PlaceRow(icon: Icons.history, title: 'Grand marché', subtitle: 'Grand marché, Niamey', onTap: () {}),
          ]),
        ),
      ),
    );
  });

  testWidgets('mon compte', (tester) async {
    await _shot(
      tester,
      'client-mon-compte',
      AccountView(
        branding: _brand,
        name: 'Aïchatou Issoufou',
        phone: '+227 96 12 34 56',
        cashOnDelivery: true,
        reliability: const ReliabilityInfo(level: 'top', label: 'Top ! Peu d’annulations', hint: 'Impacte la vitesse de recherche : vos courses partent sans attendre', cancelPct: 4),
        onOpen: (_) {},
      ),
      title: 'Mon compte',
    );
  });

  testWidgets('travaillez comme chauffeur', (tester) async {
    await _shot(
      tester,
      'client-travaillez-comme-chauffeur',
      DriverJoinView(branding: _brand, phone: '+227 96 12 34 56', onOpenApp: () {}, onSupport: () {}),
      title: 'Travaillez comme chauffeur',
    );
  });
}
