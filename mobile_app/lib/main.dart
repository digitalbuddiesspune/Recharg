import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'data/repositories/bbps_repository.dart';
import 'ui/core/theme.dart';
import 'ui/features/shell/main_shell.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await dotenv.load(fileName: '.env');
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.dark,
    ),
  );
  runApp(const RechargApp());
}

class RechargApp extends StatefulWidget {
  const RechargApp({super.key});

  @override
  State<RechargApp> createState() => _RechargAppState();
}

class _RechargAppState extends State<RechargApp> {
  late final RechargStore _store;

  @override
  void initState() {
    super.initState();
    _store = RechargStore();
  }

  @override
  void dispose() {
    _store.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Recharg',
      debugShowCheckedModeBanner: false,
      theme: RechargTheme.build(),
      home: MainShell(store: _store),
    );
  }
}
