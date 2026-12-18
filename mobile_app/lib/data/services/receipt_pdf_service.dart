import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:printing/printing.dart';
import '../../ui/core/widgets/operator_badge.dart';

/// Result of downloading or sharing a Bharat Connect PDF receipt.
class ReceiptDownloadResult {
  const ReceiptDownloadResult({
    required this.filename,
    this.savedLocation,
    this.uri,
    this.sharedViaSheet = false,
  });

  final String filename;
  final String? savedLocation;
  final String? uri;
  final bool sharedViaSheet;
}

/// Builds a pure-white Bharat Connect B-Assured 210mm (A4) PDF receipt,
/// saves it directly to Android Downloads, and supports open/share actions.
class ReceiptPdfService {
  static const MethodChannel _channel = MethodChannel(
    'co.recharg.recharg_app/receipt',
  );

  static String _rs(int paise) {
    return 'Rs. ${(paise / 100).toStringAsFixed(2)}';
  }

  static String _buildFilename(Map<String, dynamic> r) {
    final txnRef = (r['txnRefId'] ?? '').toString().replaceAll(
      RegExp(r'[^a-zA-Z0-9._-]'),
      '_',
    );
    final suffix = txnRef.isEmpty
        ? DateTime.now().millisecondsSinceEpoch.toString()
        : txnRef;
    return 'Recharg-Receipt-$suffix.pdf';
  }

  static Future<Uint8List> buildReceiptPdfBytes(Map<String, dynamic> r) async {
    final doc = pw.Document();
    final bAssuredSvg = await rootBundle.loadString('assets/brand/b_assured.svg');

    final respAmt = int.tryParse(r['respAmount']?.toString() ?? '0') ?? 0;
    final ccfTotal =
        int.tryParse(
          (r['ccfTotalPaise'] ?? r['custConvFee'] ?? '0').toString(),
        ) ??
        0;
    final gstPaise = int.tryParse((r['gstPaise'] ?? '0').toString()) ?? 0;
    final baseCcf =
        int.tryParse((r['baseCcfPaise'] ?? '0').toString()) ??
        (ccfTotal - gstPaise).clamp(0, ccfTotal);
    final grandTotal = respAmt + ccfTotal;

    final txnRef = (r['txnRefId'] ?? '').toString();
    final billerId = (r['billerId'] ?? '').toString();
    final billerName = (r['billerName'] ?? '').toString();
    final billerCategory = (r['billerCategory'] ?? '').toString();
    pw.MemoryImage? operatorImage;
    final opAsset = OperatorBadge.assetPathFor(billerId, billerName);
    if (opAsset != null) {
      try {
        final data = await rootBundle.load(opAsset);
        operatorImage = pw.MemoryImage(data.buffer.asUint8List());
      } catch (_) {
        operatorImage = null;
      }
    }
    final initials = billerName
        .split(RegExp(r'\s+'))
        .where((w) => w.isNotEmpty)
        .take(2)
        .map((w) => w[0].toUpperCase())
        .join();
    final submittedParams =
        (r['submittedInputParams'] as List?)?.whereType<Map>().toList() ??
        const [];

    final rows = <List<String>>[
      ['B-Connect Txn ID', txnRef],
      ['Approval Ref No.', (r['approvalRefNumber'] ?? '-').toString()],
      ['Biller Name', billerName],
      for (final p in submittedParams)
        [
          (p['paramName'] ?? 'Customer Number').toString(),
          (p['paramValue'] ?? '-').toString(),
        ],
      ['Registered Mobile', (r['registeredMobile'] ?? '-').toString()],
      ['Bill Number', (r['billNumber'] ?? '-').toString()],
      ['Bill Date', (r['billDate'] ?? '-').toString()],
      ['Bill Period', (r['billPeriod'] ?? '-').toString()],
      ['Bill Due Date', (r['dueDate'] ?? '-').toString()],
      ['Payment Mode', (r['paymentMode'] ?? '-').toString()],
      ['Payment Channel', (r['paymentChannel'] ?? 'MOB').toString()],
      ['Date & Time', (r['paidAt'] ?? '-').toString()],
      ['Status', (r['txnStatus'] ?? 'SUCCESS').toString()],
    ];

    doc.addPage(
      pw.Page(
        pageFormat: PdfPageFormat.a4,
        margin: const pw.EdgeInsets.all(28),
        build: (context) => pw.Column(
          crossAxisAlignment: pw.CrossAxisAlignment.stretch,
          children: [
            // Header: Biller badge top-left & official B Assured SVG top-right
            pw.Row(
              crossAxisAlignment: pw.CrossAxisAlignment.center,
              mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
              children: [
                pw.Expanded(
                  child: pw.Row(
                    children: [
                      pw.Container(
                        width: 38,
                        height: 38,
                        padding: const pw.EdgeInsets.all(4),
                        alignment: pw.Alignment.center,
                        decoration: pw.BoxDecoration(
                          color: operatorImage != null
                              ? PdfColors.white
                              : const PdfColor.fromInt(0xFFE40000),
                          border: operatorImage != null
                              ? pw.Border.all(color: PdfColors.grey300)
                              : null,
                          borderRadius: pw.BorderRadius.circular(8),
                        ),
                        child: operatorImage != null
                            ? pw.Image(operatorImage, fit: pw.BoxFit.contain)
                            : pw.Text(
                                initials.isEmpty ? 'RC' : initials,
                                style: pw.TextStyle(
                                  color: PdfColors.white,
                                  fontSize: 11,
                                  fontWeight: pw.FontWeight.bold,
                                ),
                              ),
                      ),
                      pw.SizedBox(width: 10),
                      pw.Expanded(
                        child: pw.Column(
                          crossAxisAlignment: pw.CrossAxisAlignment.start,
                          children: [
                            pw.Text(
                              billerCategory.toUpperCase(),
                              style: const pw.TextStyle(
                                fontSize: 9,
                                color: PdfColors.grey600,
                              ),
                            ),
                            pw.Text(
                              billerName,
                              style: pw.TextStyle(
                                fontSize: 14,
                                fontWeight: pw.FontWeight.bold,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                pw.SizedBox(width: 12),
                pw.SvgImage(svg: bAssuredSvg, height: 64),
              ],
            ),
            pw.SizedBox(height: 14),
            pw.Divider(color: PdfColors.grey300),
            pw.SizedBox(height: 14),

            // Status strip
            pw.Container(
              padding: const pw.EdgeInsets.all(14),
              decoration: pw.BoxDecoration(
                color: const PdfColor.fromInt(0xFFECFDF5),
                border: pw.Border.all(
                  color: const PdfColor.fromInt(0xFFA7F3D0),
                ),
                borderRadius: pw.BorderRadius.circular(8),
              ),
              child: pw.Row(
                mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
                children: [
                  pw.Column(
                    crossAxisAlignment: pw.CrossAxisAlignment.start,
                    children: [
                      pw.Text(
                        'Bill Payment Successful (${(r['txnStatus'] ?? 'SUCCESS').toString()})',
                        style: pw.TextStyle(
                          fontSize: 13,
                          fontWeight: pw.FontWeight.bold,
                          color: const PdfColor.fromInt(0xFF065F46),
                        ),
                      ),
                      pw.SizedBox(height: 3),
                      pw.Text(
                        'Paid via Recharg · ${(r['paidAt'] ?? '').toString()}',
                        style: const pw.TextStyle(
                          fontSize: 10,
                          color: PdfColors.grey700,
                        ),
                      ),
                    ],
                  ),
                  pw.Text(
                    _rs(grandTotal),
                    style: pw.TextStyle(
                      fontSize: 18,
                      fontWeight: pw.FontWeight.bold,
                      color: const PdfColor.fromInt(0xFF047857),
                    ),
                  ),
                ],
              ),
            ),

            pw.SizedBox(height: 18),
            pw.Text(
              'BHARAT CONNECT DIGITAL RECEIPT',
              style: pw.TextStyle(
                fontSize: 10,
                fontWeight: pw.FontWeight.bold,
                color: PdfColors.grey600,
                letterSpacing: 0.8,
              ),
            ),
            pw.SizedBox(height: 8),

            for (final row in rows)
              pw.Container(
                padding: const pw.EdgeInsets.symmetric(vertical: 5),
                decoration: const pw.BoxDecoration(
                  border: pw.Border(
                    bottom: pw.BorderSide(color: PdfColors.grey200),
                  ),
                ),
                child: pw.Row(
                  mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
                  children: [
                    pw.Text(
                      row[0],
                      style: const pw.TextStyle(
                        fontSize: 10,
                        color: PdfColors.grey700,
                      ),
                    ),
                    pw.Text(
                      row[1],
                      style: pw.TextStyle(
                        fontSize: 10,
                        fontWeight: pw.FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),

            pw.SizedBox(height: 16),
            pw.TableHelper.fromTextArray(
              border: pw.TableBorder.all(color: PdfColors.grey300),
              headerStyle: pw.TextStyle(
                fontSize: 9.5,
                fontWeight: pw.FontWeight.bold,
              ),
              headerDecoration: const pw.BoxDecoration(color: PdfColors.grey100),
              cellStyle: const pw.TextStyle(fontSize: 9.5),
              headers: const [
                'B-Connect Txn ID',
                'Bill Amount',
                'CCF',
                'GST',
                'Total Amount',
              ],
              data: [
                [
                  txnRef,
                  _rs(respAmt),
                  _rs(baseCcf),
                  _rs(gstPaise),
                  _rs(grandTotal),
                ],
              ],
            ),

            pw.Spacer(),
            pw.Divider(color: PdfColors.grey300),
            pw.SizedBox(height: 6),
            pw.Text(
              'Dramivo Private Limited · Bharat Connect (BBPS) Receipt · operations@recharg.co',
              textAlign: pw.TextAlign.center,
              style: const pw.TextStyle(fontSize: 9, color: PdfColors.grey600),
            ),
          ],
        ),
      ),
    );

    return doc.save();
  }

  static Future<ReceiptDownloadResult> downloadReceipt(
    Map<String, dynamic> r,
  ) async {
    final bytes = await buildReceiptPdfBytes(r);
    final filename = _buildFilename(r);

    if (!kIsWeb && defaultTargetPlatform == TargetPlatform.android) {
      try {
        final saved = await _channel.invokeMapMethod<String, dynamic>(
          'saveToDownloads',
          <String, dynamic>{
            'bytes': bytes,
            'filename': filename,
          },
        );
        if (saved != null) {
          return ReceiptDownloadResult(
            filename: (saved['filename'] ?? filename).toString(),
            savedLocation: (saved['location'] ?? 'Downloads/Recharg/$filename')
                .toString(),
            uri: saved['uri']?.toString(),
          );
        }
      } on MissingPluginException {
        // Fallback to printing share sheet if running against a plugin-enabled binary.
      }
    }

    await Printing.sharePdf(bytes: bytes, filename: filename);
    return ReceiptDownloadResult(
      filename: filename,
      sharedViaSheet: true,
    );
  }

  static Future<void> openOrShareReceipt(
    ReceiptDownloadResult result,
    Map<String, dynamic> r,
  ) async {
    if (!kIsWeb &&
        defaultTargetPlatform == TargetPlatform.android &&
        result.uri != null &&
        result.uri!.isNotEmpty) {
      try {
        final opened = await _channel.invokeMethod<bool>(
          'openPdf',
          <String, dynamic>{'uri': result.uri},
        );
        if (opened == true) return;
      } catch (_) {
        // Fall back to share sheet below.
      }
    }

    final bytes = await buildReceiptPdfBytes(r);
    await Printing.sharePdf(bytes: bytes, filename: result.filename);
  }
}
