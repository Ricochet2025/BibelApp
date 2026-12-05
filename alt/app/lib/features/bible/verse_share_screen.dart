import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/rendering.dart';
import 'package:flutter/material.dart';
import 'package:share_plus/share_plus.dart';

import '../../models/verse.dart';
import '../../shared/app_theme.dart';

/// Vollbild-Vorschau eines Verses zum Teilen. Die Bedienelemente blenden
/// nach 3 Sekunden aus, danach bleibt nur der Vers mit dem App-Namen sichtbar
/// (Story-artige Darstellung), bevor das Bild geteilt wird.
class VerseShareScreen extends StatefulWidget {
  final BibleVerse verse;
  const VerseShareScreen({super.key, required this.verse});

  @override
  State<VerseShareScreen> createState() => _VerseShareScreenState();
}

class _VerseShareScreenState extends State<VerseShareScreen> {
  final _repaintKey = GlobalKey();
  bool _controlsVisible = true;

  @override
  void initState() {
    super.initState();
    Future.delayed(const Duration(seconds: 3), () {
      if (mounted) setState(() => _controlsVisible = false);
    });
  }

  Future<void> _share() async {
    final boundary = _repaintKey.currentContext?.findRenderObject() as RenderRepaintBoundary?;
    if (boundary == null) return;
    final image = await boundary.toImage(pixelRatio: 3);
    final byteData = await image.toByteData(format: ui.ImageByteFormat.png);
    if (byteData == null) return;
    final bytes = byteData.buffer.asUint8List();
    await SharePlus.instance.share(
      ShareParams(
        text: '${widget.verse.text}\n– ${widget.verse.reference}',
        files: [XFile.fromData(bytes, mimeType: 'image/png', name: 'vers.png')],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.green,
      body: Stack(
        children: [
          RepaintBoundary(
            key: _repaintKey,
            child: Container(
              width: double.infinity,
              height: double.infinity,
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [AppColors.green, AppColors.greenDark],
                ),
              ),
              padding: const EdgeInsets.symmetric(horizontal: 32),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(
                    '„${widget.verse.text}"',
                    textAlign: TextAlign.center,
                    style: const TextStyle(color: AppColors.paper, fontSize: 24, fontWeight: FontWeight.w600, height: 1.4),
                  ),
                  const SizedBox(height: 20),
                  Text(
                    widget.verse.reference,
                    style: const TextStyle(color: AppColors.gold, fontSize: 15, fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(height: 48),
                  AnimatedOpacity(
                    opacity: _controlsVisible ? 0 : 1,
                    duration: const Duration(milliseconds: 500),
                    child: const Text(
                      'Bibel-App',
                      style: TextStyle(color: Colors.white70, fontSize: 13, letterSpacing: 2),
                    ),
                  ),
                ],
              ),
            ),
          ),
          AnimatedOpacity(
            opacity: _controlsVisible ? 1 : 0,
            duration: const Duration(milliseconds: 500),
            child: SafeArea(
              child: Column(
                children: [
                  Row(
                    children: [
                      IconButton(
                        icon: const Icon(Icons.close, color: AppColors.paper),
                        onPressed: () => Navigator.of(context).pop(),
                      ),
                    ],
                  ),
                  const Spacer(),
                  Padding(
                    padding: const EdgeInsets.all(24),
                    child: SizedBox(
                      width: double.infinity,
                      child: ElevatedButton.icon(
                        onPressed: _share,
                        icon: const Icon(Icons.ios_share),
                        label: const Text('Teilen'),
                        style: ElevatedButton.styleFrom(backgroundColor: AppColors.gold, foregroundColor: AppColors.greenDark),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
