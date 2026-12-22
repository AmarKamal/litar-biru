import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_tts/flutter_tts.dart';
import 'package:webview_flutter/webview_flutter.dart';

/// The app always opens the live game, so a push to GitHub updates it too.
const gameUrl = 'https://amarkamal.github.io/litar-biru/';
const navy = Color(0xFF0B1A2E);

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await SystemChrome.setPreferredOrientations([
    DeviceOrientation.landscapeLeft,
    DeviceOrientation.landscapeRight,
  ]);
  runApp(const MaterialApp(
    title: 'Litar Biru',
    debugShowCheckedModeBanner: false,
    home: GamePage(),
  ));
}

class GamePage extends StatefulWidget {
  const GamePage({super.key});

  @override
  State<GamePage> createState() => _GamePageState();
}

class _GamePageState extends State<GamePage> with WidgetsBindingObserver {
  final _tts = FlutterTts();
  late final WebViewController _web;
  bool _loading = true;
  bool _failed = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _hideBars();
    _web = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(navy)
      ..addJavaScriptChannel('LitarApp', onMessageReceived: _onGame)
      ..setNavigationDelegate(NavigationDelegate(
        onPageFinished: (_) => setState(() => _loading = false),
        onWebResourceError: (e) {
          if (e.isForMainFrame ?? false) setState(() => _failed = true);
        },
      ))
      ..loadRequest(Uri.parse(gameUrl));
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _tts.stop();
    super.dispose();
  }

  void _hideBars() =>
      SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      _hideBars();
    } else {
      _tts.stop();
    }
  }

  /// The game sends the instructor's lines; the phone's own voice reads them.
  Future<void> _onGame(JavaScriptMessage message) async {
    final data = jsonDecode(message.message) as Map<String, dynamic>;
    await _tts.stop();
    final lang = data['lang'] as String;
    if (await _tts.isLanguageAvailable(lang) != true) return;
    await _tts.setLanguage(lang);
    await _tts.speak(data['say'] as String);
  }

  /// Back pauses the lesson, then goes to the menu, then closes the app.
  Future<void> _back() async {
    var handled = false;
    try {
      final r = await _web
          .runJavaScriptReturningResult('window.appBack ? appBack() : false');
      handled = r.toString() == 'true' || r.toString() == '1';
    } catch (_) {}
    if (!handled) await SystemNavigator.pop();
  }

  void _retry() {
    setState(() {
      _failed = false;
      _loading = true;
    });
    _web.loadRequest(Uri.parse(gameUrl));
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _back();
      },
      child: Scaffold(
        backgroundColor: navy,
        resizeToAvoidBottomInset: false,
        body: Stack(
          fit: StackFit.expand,
          children: [
            WebViewWidget(controller: _web),
            if (_loading && !_failed)
              const ColoredBox(
                color: navy,
                child: Center(child: CircularProgressIndicator(color: Colors.amber)),
              ),
            if (_failed)
              ColoredBox(
                color: navy,
                child: Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Text(
                        'Tiada internet. Sambung dan cuba lagi.',
                        style: TextStyle(color: Colors.white, fontSize: 18),
                      ),
                      const SizedBox(height: 16),
                      FilledButton(
                          onPressed: _retry, child: const Text('Cuba lagi')),
                    ],
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
