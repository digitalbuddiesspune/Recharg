import 'package:flutter_test/flutter_test.dart';
import 'package:recharg_app/main.dart';

void main() {
  testWidgets('RechargApp renders home shell and navigation tabs', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(const RechargApp());
    await tester.pump();

    expect(find.text('recharg'), findsWidgets);
    expect(find.text('Home'), findsOneWidget);
    expect(find.text('History'), findsOneWidget);
    expect(find.text('Wallet'), findsOneWidget);
    expect(find.text('Account'), findsOneWidget);
    expect(find.text('Pay Bills'), findsOneWidget);
  });
}
