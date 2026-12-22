import 'package:flutter_test/flutter_test.dart';
import 'package:litar_biru/main.dart';

void main() {
  test('opens the live game', () => expect(gameUrl, startsWith('https://')));
}
