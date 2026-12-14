import 'package:flutter/material.dart';
import '../../../data/repositories/bbps_repository.dart';
import '../../core/theme.dart';
import '../../core/widgets/bottom_nav_bar.dart';
import '../account/account_screen.dart';
import '../history/history_screen.dart';
import '../home/home_screen.dart';
import '../recharge/recharge_flow_screen.dart';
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

  @override
  void initState() {
    super.initState();
    widget.store.refreshAll();
  }

  void _setTab(int index) {
    if (_tabIndex == index) return;
    setState(() => _tabIndex = index);
  }

  void _openQuickPay() {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => RechargeFlowScreen(store: widget.store),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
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
    );
  }
}
