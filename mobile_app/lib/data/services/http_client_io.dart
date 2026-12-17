import 'dart:io';
import 'package:cronet_http/cronet_http.dart';
import 'package:http/http.dart' as http;

/// Uses Android's native Cronet (Chromium) network stack on Android devices so
/// IPv6-only 5G networks (DNS64/NAT64), Wi-Fi <-> 5G handoffs, and Android
/// ConnectivityManager routing work reliably.
http.Client createPlatformHttpClient() {
  if (Platform.isAndroid && !Platform.environment.containsKey('FLUTTER_TEST')) {
    try {
      final engine = CronetEngine.build(
        cacheMode: CacheMode.memory,
        cacheMaxSize: 2 * 1024 * 1024,
        enableHttp2: true,
        enableQuic: false,
      );
      return CronetClient.fromCronetEngine(engine, closeEngine: true);
    } catch (_) {
      return http.Client();
    }
  }
  return http.Client();
}
