import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../../data/repositories/bbps_repository.dart';
import '../../core/theme.dart';
import '../../core/widgets/bottom_nav_bar.dart';
import '../account/account_screen.dart';
import '../history/history_screen.dart';
import '../home/home_screen.dart';
import '../recharge/recharge_bills_hub_screen.dart';
import '../wallet/wallet_screen.dart';

/// Mirrors DadapayApp's `MainTabs.tsx`:
/// 4 persistent tabs (Home, History, Wallet, Account) with a floating 3D
/// bottom bar and center crimson Pay FAB.
class MainShell extends StatefulWidget {
  const MainShell({super.key, required this.store});

  final RechargStore store;

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int _tabIndex = 0;
  DateTime? _lastBackPressAt;

  @override
  void initState() {
    super.initState();
    widget.store.refreshAll();
  }

  void _setTab(int index) {
    if (_tabIndex == index) return;
    _lastBackPressAt = null;
    setState(() => _tabIndex = index);
  }

  void _handleBackPress() {
    if (_tabIndex != 0) {
      setState(() => _tabIndex = 0);
      _lastBackPressAt = null;
      return;
    }

    final now = DateTime.now();
    if (_lastBackPressAt == null ||
        now.difference(_lastBackPressAt!) > const Duration(seconds: 2)) {
      _lastBackPressAt = now;
      final messenger = ScaffoldMessenger.of(context);
      messenger
        ..hideCurrentSnackBar()
        ..showSnackBar(
          SnackBar(
            content: const Text(
              'Tap again to exit',
              textAlign: TextAlign.center,
              style: TextStyle(
                color: Colors.white,
                fontWeight: FontWeight.w600,
                fontSize: 13.5,
              ),
            ),
            behavior: SnackBarBehavior.floating,
            backgroundColor: RechargColors.ink,
            duration: const Duration(seconds: 2),
            margin: const EdgeInsets.fromLTRB(64, 0, 64, 16),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(24),
            ),
          ),
        );
      return;
    }

    SystemNavigator.pop();
  }

  void _openQuickPay() {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => RechargeBillsHubScreen(store: widget.store),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (didPop) return;
        _handleBackPress();
      },
      child: Scaffold(
        backgroundColor: RechargColors.bg,
        extendBody: true,
        body: IndexedStack(
          index: _tabIndex,
          children: [
            HomeScreen(store: widget.store, onSwitchTab: _setTab),
            HistoryScreen(store: widget.store),
            WalletScreen(store: widget.store, onGoHistory: () => _setTab(1)),
            AccountScreen(store: widget.store, onSwitchTab: _setTab),
          ],
        ),
        bottomNavigationBar: RechargBottomNavBar(
          currentIndex: _tabIndex,
          onTap: _setTab,
          onCenterTap: _openQuickPay,
        ),
      ),
    );
  }
}
