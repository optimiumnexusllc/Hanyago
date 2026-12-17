#!/usr/bin/env python3
"""Prépare le projet iOS d'une app Flutter (idempotent) : appelé par prepare-native.sh.

  prepare-ios.py --app passenger|driver --label "Sondaa" --bundle-id ne.sondaa.passenger \
                 --driver-scheme sondaa-ne-driver [--allow-cleartext] ios/

- Info.plist : nom affiché, textes d'autorisation en français, GPS en arrière-plan (chauffeur),
  notifications, lien d'ouverture de l'app chauffeur, chiffrement standard déclaré (pas de formulaire export)
- project.pbxproj : identifiant de l'app, iPhone seulement, iOS 15 minimum, droits (notifications)
- Runner.entitlements : notifications (aps-environment)
- Podfile : iOS 15 minimum pour toutes les dépendances (Firebase l'exige)
"""
import argparse
import plistlib
import re
import sys
from pathlib import Path

IOS_MIN = '15.0'

TEXTS = {
    'location_when_in_use': {
        'passenger': "Votre position sert à trouver le chauffeur le plus proche et à fixer le point de départ.",
        'driver': "Votre position sert à vous proposer les courses proches et à guider le client jusqu'à vous.",
    },
    'location_always': "Pendant une course ou une livraison, votre position continue d'être envoyée écran éteint, "
                       "pour que le client et l'équipe suivent le trajet. Elle n'est plus suivie quand vous êtes hors service.",
    'camera': "L'appareil photo sert à photographier vos documents, la marchandise ou à vérifier votre identité.",
    'photos': "Vos photos ne servent qu'à joindre un document ou une image que vous choisissez.",
    'microphone': "Le micro n'est pas utilisé ; cette autorisation n'est jamais demandée.",
}


def edit_plist(path: Path, app: str, label: str, scheme: str, cleartext: bool) -> None:
    with path.open('rb') as f:
        p = plistlib.load(f)
    driver = app == 'driver'
    p['CFBundleDisplayName'] = label
    p['NSLocationWhenInUseUsageDescription'] = TEXTS['location_when_in_use'][app]
    p['NSCameraUsageDescription'] = TEXTS['camera']
    p['NSPhotoLibraryUsageDescription'] = TEXTS['photos']
    p['NSMicrophoneUsageDescription'] = TEXTS['microphone']
    # HTTPS seulement : chiffrement standard, exempté de déclaration d'export
    p['ITSAppUsesNonExemptEncryption'] = False
    modes = ['remote-notification']
    if driver:
        p['NSLocationAlwaysAndWhenInUseUsageDescription'] = TEXTS['location_always']
        p['NSLocationAlwaysUsageDescription'] = TEXTS['location_always']
        modes = ['location', 'remote-notification']
        # l'app client ouvre l'app chauffeur par <marque>-driver://open
        types = [t for t in p.get('CFBundleURLTypes', []) if scheme not in t.get('CFBundleURLSchemes', [])]
        types.append({'CFBundleURLName': f'{scheme}.open', 'CFBundleURLSchemes': [scheme]})
        p['CFBundleURLTypes'] = types
    else:
        # pouvoir savoir si l'app chauffeur est installée avant de l'ouvrir
        queried = set(p.get('LSApplicationQueriesSchemes', []))
        queried.add(scheme)
        p['LSApplicationQueriesSchemes'] = sorted(queried)
    p['UIBackgroundModes'] = sorted(set(p.get('UIBackgroundModes', [])) | set(modes))
    if cleartext:
        # développement seulement : API locale en http
        p['NSAppTransportSecurity'] = {'NSAllowsArbitraryLoads': True}
    else:
        p.pop('NSAppTransportSecurity', None)
    with path.open('wb') as f:
        plistlib.dump(p, f)


def edit_project(path: Path, bundle_id: str) -> None:
    s = path.read_text(encoding='utf-8')
    # identifiants : l'app (Runner) et ses tests (RunnerTests), quelle que soit la valeur créée par flutter create
    def bundle(m: re.Match) -> str:
        current = m.group(1)
        new = f'{bundle_id}.RunnerTests' if current.endswith('.RunnerTests') else bundle_id
        return f'PRODUCT_BUNDLE_IDENTIFIER = {new};'
    # ex. "PRODUCT_BUNDLE_IDENTIFIER = ne.sondaa.sondaaPassenger;" ; testeur : https://regex101.com
    s = re.sub(r'PRODUCT_BUNDLE_IDENTIFIER = ([^;]+);', bundle, s)
    # ex. "IPHONEOS_DEPLOYMENT_TARGET = 13.0;"
    s = re.sub(r'IPHONEOS_DEPLOYMENT_TARGET = [0-9.]+;', f'IPHONEOS_DEPLOYMENT_TARGET = {IOS_MIN};', s)
    # iPhone seulement ; ex. 'TARGETED_DEVICE_FAMILY = "1,2";'
    s = re.sub(r'TARGETED_DEVICE_FAMILY = "?[0-9,]+"?;', 'TARGETED_DEVICE_FAMILY = 1;', s)
    # droits de l'app (notifications) sur chaque configuration de l'app, pas des tests
    if 'CODE_SIGN_ENTITLEMENTS' not in s:
        s = s.replace(f'PRODUCT_BUNDLE_IDENTIFIER = {bundle_id};',
                      f'CODE_SIGN_ENTITLEMENTS = Runner/Runner.entitlements;\n\t\t\t\tPRODUCT_BUNDLE_IDENTIFIER = {bundle_id};')
    if s.count('CODE_SIGN_ENTITLEMENTS') < 3:
        sys.exit("project.pbxproj : configurations de l'app introuvables (Debug, Release, Profile)")
    path.write_text(s, encoding='utf-8')


def write_entitlements(path: Path) -> None:
    # « development » en local ; l'export pour l'App Store le passe en « production »
    with path.open('wb') as f:
        plistlib.dump({'aps-environment': 'development'}, f)


PODFILE = f"""# Créé par mobile/scripts/prepare-ios.py (modèle Flutter, iOS {IOS_MIN} minimum pour Firebase)
platform :ios, '{IOS_MIN}'
ENV['COCOAPODS_DISABLE_STATS'] = 'true'

project 'Runner', {{
  'Debug' => :debug,
  'Profile' => :release,
  'Release' => :release,
}}

def flutter_root
  generated_xcode_build_settings_path = File.expand_path(File.join('..', 'Flutter', 'Generated.xcconfig'), __FILE__)
  unless File.exist?(generated_xcode_build_settings_path)
    raise "#{{generated_xcode_build_settings_path}} must exist. If you're running pod install manually, make sure flutter pub get is executed first"
  end

  File.foreach(generated_xcode_build_settings_path) do |line|
    matches = line.match(/FLUTTER_ROOT\\=(.*)/)
    return matches[1].strip if matches
  end
  raise "FLUTTER_ROOT not found in #{{generated_xcode_build_settings_path}}. Try deleting Generated.xcconfig, then run flutter pub get"
end

require File.expand_path(File.join('packages', 'flutter_tools', 'bin', 'podhelper'), flutter_root)

flutter_ios_podfile_setup

target 'Runner' do
  use_frameworks!

  flutter_install_all_ios_pods File.dirname(File.realpath(__FILE__))
  target 'RunnerTests' do
    inherit! :search_paths
  end
end

post_install do |installer|
  installer.pods_project.targets.each do |target|
    flutter_additional_ios_build_settings(target)
    target.build_configurations.each do |config|
      config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '{IOS_MIN}'
    end
  end
end
"""


def write_podfile(path: Path) -> None:
    if path.exists():
        s = path.read_text(encoding='utf-8')
        # ex. "# platform :ios, '13.0'" ou "platform :ios, '12.0'"
        s = re.sub(r"^#?\s*platform :ios, '[0-9.]+'", f"platform :ios, '{IOS_MIN}'", s, flags=re.M)
        path.write_text(s, encoding='utf-8')
    else:
        path.write_text(PODFILE, encoding='utf-8')


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--app', choices=['passenger', 'driver'], required=True)
    ap.add_argument('--label', required=True)
    ap.add_argument('--bundle-id', required=True)
    ap.add_argument('--driver-scheme', required=True)
    ap.add_argument('--allow-cleartext', action='store_true')
    ap.add_argument('ios_dir', type=Path)
    a = ap.parse_args()
    ios = a.ios_dir
    plist, project = ios / 'Runner' / 'Info.plist', ios / 'Runner.xcodeproj' / 'project.pbxproj'
    for f in (plist, project):
        if not f.exists():
            sys.exit(f'Fichier introuvable : {f} (lancez flutter create --platforms ios .)')
    edit_plist(plist, a.app, a.label, a.driver_scheme, a.allow_cleartext)
    edit_project(project, a.bundle_id)
    write_entitlements(ios / 'Runner' / 'Runner.entitlements')
    write_podfile(ios / 'Podfile')
    print(f'✓ iOS prêt : {a.label} ({a.bundle_id}), iOS {IOS_MIN} minimum, iPhone')


if __name__ == '__main__':
    main()
