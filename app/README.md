# Litar Biru app (Flutter)

A full screen, landscape app around the live game. The 3D game itself stays in HTML/JS, so there is one game to look after and a push to `main` updates the app too. It needs internet.

What the app adds: no browser bars, always landscape, the phone's own Malay voice, and a back button that pauses first.

First time:

    cd app
    flutter create --platforms=android --org com.amarkamal --project-name litar_biru .
    flutter run

`flutter create` only adds the missing Android files; it keeps the ones already here.

Make an APK to share:

    flutter build apk --release

The file is `build/app/outputs/flutter-apk/app-release.apk`.
