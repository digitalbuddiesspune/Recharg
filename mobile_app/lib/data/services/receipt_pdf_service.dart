import 'package:flutter/services.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:printing/printing.dart';

/// Builds a pure-white Bharat Connect B-Assured 210mm (A4) PDF receipt
/// and opens the OS share / download sheet to save it cleanly.
class ReceiptPdfService {
  static String _rs(int paise) {
    return 'Rs. ${(paise / 100).toStringAsFixed(2)}';
  }

  static Future<void> downloadReceipt(Map<String, dynamic> r) async {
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
    final billerName = (r['billerName'] ?? '').toString();
    final billerCategory = (r['billerCategory'] ?? '').toString();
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
                        width: 34,
                        height: 34,
                        alignment: pw.Alignment.center,
                        decoration: const pw.BoxDecoration(
                          color: PdfColor.fromInt(0xFFE40000),
                          shape: pw.BoxShape.circle,
                        ),
                        child: pw.Text(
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

    final bytes = await doc.save();
    await Printing.sharePdf(
      bytes: bytes,
      filename: 'Recharg-Receipt-${txnRef.isEmpty ? DateTime.now().millisecondsSinceEpoch : txnRef}.pdf',
    );
  }
}
