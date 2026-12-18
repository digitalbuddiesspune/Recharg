import 'package:flutter/material.dart';

class ServiceCategoryMeta {
  const ServiceCategoryMeta({
    required this.key,
    required this.label,
    required this.shortLabel,
    required this.icon,
    required this.badge,
  });

  final String key;
  final String label;
  final String shortLabel;
  final IconData icon;
  final String badge;
}

const List<ServiceCategoryMeta> kServiceCategories = [
  ServiceCategoryMeta(
    key: 'Agent Collection',
    label: 'Agent Collection',
    shortLabel: 'Agent\nCollection',
    icon: Icons.badge_rounded,
    badge: 'BBPS',
  ),
  ServiceCategoryMeta(
    key: 'Broadband Postpaid',
    label: 'Broadband Postpaid',
    shortLabel: 'Broadband\nPostpaid',
    icon: Icons.wifi_rounded,
    badge: 'Live Bill',
  ),
  ServiceCategoryMeta(
    key: 'Cable TV',
    label: 'Cable TV',
    shortLabel: 'Cable TV',
    icon: Icons.connected_tv_rounded,
    badge: 'Instant',
  ),
  ServiceCategoryMeta(
    key: 'Clubs and Associations',
    label: 'Clubs and Associations',
    shortLabel: 'Clubs &\nAssoc.',
    icon: Icons.groups_rounded,
    badge: 'Live Bill',
  ),
  ServiceCategoryMeta(
    key: 'Credit Card',
    label: 'Credit Card',
    shortLabel: 'Credit\nCard',
    icon: Icons.credit_card_rounded,
    badge: 'Live Bill',
  ),
  ServiceCategoryMeta(
    key: 'DTH',
    label: 'DTH',
    shortLabel: 'DTH',
    icon: Icons.live_tv_rounded,
    badge: 'HD Packs',
  ),
  ServiceCategoryMeta(
    key: 'eChallan',
    label: 'eChallan',
    shortLabel: 'eChallan',
    icon: Icons.receipt_long_rounded,
    badge: 'Live Bill',
  ),
  ServiceCategoryMeta(
    key: 'Education Fees',
    label: 'Education Fees',
    shortLabel: 'Education\nFees',
    icon: Icons.school_rounded,
    badge: 'Live Bill',
  ),
  ServiceCategoryMeta(
    key: 'Electricity',
    label: 'Electricity',
    shortLabel: 'Electricity',
    icon: Icons.bolt_rounded,
    badge: 'Live Bill',
  ),
  ServiceCategoryMeta(
    key: 'EV Recharge',
    label: 'EV Recharge',
    shortLabel: 'EV\nRecharge',
    icon: Icons.ev_station_rounded,
    badge: 'Instant',
  ),
  ServiceCategoryMeta(
    key: 'Fastag',
    label: 'Fastag',
    shortLabel: 'Fastag',
    icon: Icons.directions_car_rounded,
    badge: 'Instant',
  ),
  ServiceCategoryMeta(
    key: 'Fleet Card Recharge',
    label: 'Fleet Card Recharge',
    shortLabel: 'Fleet Card\nRecharge',
    icon: Icons.local_shipping_rounded,
    badge: 'Instant',
  ),
  ServiceCategoryMeta(
    key: 'Gas',
    label: 'Gas',
    shortLabel: 'Gas',
    icon: Icons.propane_tank_rounded,
    badge: 'Live Bill',
  ),
  ServiceCategoryMeta(
    key: 'Donation',
    label: 'Donation',
    shortLabel: 'Donation',
    icon: Icons.volunteer_activism_rounded,
    badge: 'Verified',
  ),
  ServiceCategoryMeta(
    key: 'Forex',
    label: 'Forex',
    shortLabel: 'Forex',
    icon: Icons.currency_exchange_rounded,
    badge: 'Verified',
  ),
  ServiceCategoryMeta(
    key: 'Housing Society',
    label: 'Housing Society',
    shortLabel: 'Housing\nSociety',
    icon: Icons.apartment_rounded,
    badge: 'Live Bill',
  ),
  ServiceCategoryMeta(
    key: 'Insurance',
    label: 'Insurance',
    shortLabel: 'Insurance',
    icon: Icons.verified_user_rounded,
    badge: 'Live Bill',
  ),
  ServiceCategoryMeta(
    key: 'Landline Postpaid',
    label: 'Landline Postpaid',
    shortLabel: 'Landline\nPostpaid',
    icon: Icons.call_rounded,
    badge: 'Live Bill',
  ),
  ServiceCategoryMeta(
    key: 'Loan Repayment',
    label: 'Loan Repayment',
    shortLabel: 'Loan\nRepayment',
    icon: Icons.account_balance_wallet_rounded,
    badge: 'Live Bill',
  ),
  ServiceCategoryMeta(
    key: 'LPG Gas',
    label: 'LPG Gas',
    shortLabel: 'LPG Gas',
    icon: Icons.local_fire_department_rounded,
    badge: 'Live Bill',
  ),
  ServiceCategoryMeta(
    key: 'Mobile Postpaid',
    label: 'Mobile Postpaid',
    shortLabel: 'Mobile\nPostpaid',
    icon: Icons.phone_android_rounded,
    badge: 'Live Bill',
  ),
  ServiceCategoryMeta(
    key: 'Mobile Prepaid',
    label: 'Mobile Prepaid',
    shortLabel: 'Mobile\nPrepaid',
    icon: Icons.smartphone_rounded,
    badge: 'Auto Fetch',
  ),
  ServiceCategoryMeta(
    key: 'Municipal Services',
    label: 'Municipal Services',
    shortLabel: 'Municipal\nServices',
    icon: Icons.location_city_rounded,
    badge: 'Gov',
  ),
  ServiceCategoryMeta(
    key: 'Municipal Taxes',
    label: 'Municipal Taxes',
    shortLabel: 'Municipal\nTaxes',
    icon: Icons.receipt_rounded,
    badge: 'Gov',
  ),
  ServiceCategoryMeta(
    key: 'National Pension System',
    label: 'National Pension System',
    shortLabel: 'National\nPension\nSystem',
    icon: Icons.account_balance_rounded,
    badge: 'Gov',
  ),
  ServiceCategoryMeta(
    key: 'NCMC Recharge',
    label: 'NCMC Recharge',
    shortLabel: 'NCMC\nRecharge',
    icon: Icons.directions_subway_rounded,
    badge: 'Top-Up',
  ),
  ServiceCategoryMeta(
    key: 'Prepaid Meter',
    label: 'Prepaid Meter',
    shortLabel: 'Prepaid\nMeter',
    icon: Icons.speed_rounded,
    badge: 'Top-Up',
  ),
  ServiceCategoryMeta(
    key: 'Rental',
    label: 'Rental',
    shortLabel: 'Rental',
    icon: Icons.home_work_rounded,
    badge: 'Verified',
  ),
  ServiceCategoryMeta(
    key: 'Subscription',
    label: 'Subscription',
    shortLabel: 'Subscription',
    icon: Icons.play_circle_fill_rounded,
    badge: 'Plans',
  ),
  ServiceCategoryMeta(
    key: 'Water',
    label: 'Water',
    shortLabel: 'Water',
    icon: Icons.water_drop_rounded,
    badge: 'Live Bill',
  ),
];

IconData categoryIconFor(String category) {
  for (final c in kServiceCategories) {
    if (c.key.toLowerCase() == category.toLowerCase()) return c.icon;
  }
  return Icons.receipt_long_rounded;
}

/// Formats numbers with Indian comma grouping (e.g. 2,47,642.00).
String formatInr(double rupees, {bool decimals = true}) {
  final negative = rupees < 0;
  final absVal = rupees.abs();
  final fixed = decimals ? absVal.toStringAsFixed(2) : absVal.round().toString();
  final parts = fixed.split('.');
  final intPart = parts[0];

  String formatted;
  if (intPart.length <= 3) {
    formatted = intPart;
  } else {
    final last3 = intPart.substring(intPart.length - 3);
    var rest = intPart.substring(0, intPart.length - 3);
    final chunks = <String>[];
    while (rest.length > 2) {
      chunks.insert(0, rest.substring(rest.length - 2));
      rest = rest.substring(0, rest.length - 2);
    }
    if (rest.isNotEmpty) chunks.insert(0, rest);
    formatted = '${chunks.join(',')},$last3';
  }

  final withDec = decimals ? '$formatted.${parts[1]}' : formatted;
  return '${negative ? '-' : ''}₹$withDec';
}

String formatPaise(int paise, {bool decimals = true}) {
  return formatInr(paise / 100.0, decimals: decimals);
}

String txnGroupLabel(DateTime dt) {
  final now = DateTime.now();
  final today = DateTime(now.year, now.month, now.day);
  final day = DateTime(dt.year, dt.month, dt.day);
  final diff = today.difference(day).inDays;
  if (diff <= 0) return 'Today';
  if (diff == 1) return 'Yesterday';
  if (diff <= 7) return 'This Week';
  return 'Earlier';
}

String formatShortDateTime(DateTime dt) {
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  final local = dt.toLocal();
  final hour12 = local.hour % 12 == 0 ? 12 : local.hour % 12;
  final ampm = local.hour >= 12 ? 'PM' : 'AM';
  final min = local.minute.toString().padLeft(2, '0');
  return '${local.day} ${months[local.month - 1]}, $hour12:$min $ampm';
}
