package id.remotion.aistudio.agents

import android.net.Uri
import android.widget.VideoView
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView

private val NeonMint = Color(0xFF67F5D0)
private val NeonBlue = Color(0xFF8D9BFF)

@Composable
fun ProductionStudioPanel(
    spec: RemotionSpec,
    onSpecChange: (RemotionSpec) -> Unit,
    compact: Boolean = false,
) {
    var selectedVideo by remember { mutableStateOf<Uri?>(null) }
    var widthDraft by remember(spec.width) { mutableStateOf(spec.width.toString()) }
    var heightDraft by remember(spec.height) { mutableStateOf(spec.height.toString()) }
    val pickVideo = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { selectedVideo = it }

    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text("LIVE PRODUCTION", style = MaterialTheme.typography.labelSmall, color = NeonMint, fontWeight = FontWeight.Bold)
                Text("Frame & format", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Text("Atur komposisi Remotion sebelum agent mulai.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            Surface(shape = RoundedCornerShape(14.dp), color = MaterialTheme.colorScheme.secondaryContainer) {
                Column(Modifier.padding(horizontal = 12.dp, vertical = 8.dp), horizontalAlignment = Alignment.End) {
                    Text("${spec.totalFrames}f", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Text("${spec.fps} fps", style = MaterialTheme.typography.labelSmall)
                }
            }
        }

        VideoPreviewStage(spec, selectedVideo, onPick = { pickVideo.launch("video/*") })

        Text("PRESET PLATFORM", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, fontWeight = FontWeight.Bold)
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            VideoDestination.entries.forEach { destination ->
                val options = productionPresets.filter { it.destination == destination }
                if (options.isNotEmpty()) {
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(destination.label, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                            options.forEach { preset ->
                                val selected = spec.width == preset.width && spec.height == preset.height && spec.fps == preset.fps && spec.durationSeconds == preset.durationSeconds && spec.destination == destination
                                FilterChip(selected = selected, onClick = {
                                    onSpecChange(RemotionSpec(destination, preset.width, preset.height, preset.fps, preset.durationSeconds))
                                }, label = { Text(preset.title.substringAfter(" · ")) })
                            }
                        }
                    }
                }
            }
        }

        Text("SKALA & RESOLUSI", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, fontWeight = FontWeight.Bold)
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(7.dp)) {
            listOf(720 to 1280, 1080 to 1920, 1440 to 2560, 1920 to 1080, 3840 to 2160).forEach { (width, height) ->
                val selected = spec.width == width && spec.height == height
                FilterChip(selected = selected, onClick = {
                    onSpecChange(spec.copy(destination = VideoDestination.CUSTOM, width = width, height = height))
                }, label = { Text("${width}×$height") })
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(
                value = widthDraft, onValueChange = { value ->
                    widthDraft = value
                    value.toIntOrNull()?.takeIf { it in 144..7680 }?.let { onSpecChange(spec.copy(destination = VideoDestination.CUSTOM, width = it)) }
                },
                modifier = Modifier.weight(1f), label = { Text("Lebar px") }, singleLine = true,
            )
            OutlinedTextField(
                value = heightDraft, onValueChange = { value ->
                    heightDraft = value
                    value.toIntOrNull()?.takeIf { it in 144..7680 }?.let { onSpecChange(spec.copy(destination = VideoDestination.CUSTOM, height = it)) }
                },
                modifier = Modifier.weight(1f), label = { Text("Tinggi px") }, singleLine = true,
            )
        }

        Text("FRAME RATE · FPS", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, fontWeight = FontWeight.Bold)
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(7.dp)) {
            listOf(24, 25, 30, 50, 60).forEach { fps ->
                FilterChip(selected = spec.fps == fps, onClick = { onSpecChange(spec.copy(fps = fps)) }, label = { Text("$fps fps") })
            }
        }

        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text("Durasi", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                Text("${spec.durationSeconds} detik · ${spec.totalFrames} frame total", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            listOf(15, 30, 60, 90).forEach { seconds ->
                FilterChip(selected = spec.durationSeconds == seconds, onClick = { onSpecChange(spec.copy(durationSeconds = seconds)) }, label = { Text("${seconds}s") })
            }
        }
        Slider(value = spec.durationSeconds.toFloat(), onValueChange = { onSpecChange(spec.copy(durationSeconds = it.toInt().coerceIn(1, 180))) }, valueRange = 1f..180f)
        Text("${spec.aspectLabel}  ·  ${spec.width}×${spec.height}  ·  ${spec.destination.label}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        if (!compact) Text("Pilih file untuk memutar hasil render MP4 di sini. Tanpa file, monitor menampilkan mockup komposisi dan parameter aktif.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun VideoPreviewStage(spec: RemotionSpec, videoUri: Uri?, onPick: () -> Unit) {
    val context = LocalContext.current
    var videoView by remember { mutableStateOf<VideoView?>(null) }
    LaunchedEffect(videoUri, videoView) {
        val view = videoView ?: return@LaunchedEffect
        if (videoUri == null) view.stopPlayback() else {
            view.setVideoURI(videoUri)
            view.setOnPreparedListener { player ->
                player.isLooping = true
                player.start()
            }
        }
    }
    DisposableEffect(videoView) {
        onDispose { videoView?.stopPlayback() }
    }

    Card(colors = CardDefaults.cardColors(containerColor = Color(0xFF0B101A))) {
        Column(Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("PREVIEW MONITOR", Modifier.weight(1f), style = MaterialTheme.typography.labelSmall, color = NeonMint, fontWeight = FontWeight.Bold)
                Text("${spec.aspectLabel}  ·  ${spec.fps} FPS", style = MaterialTheme.typography.labelSmall, color = Color.LightGray)
            }
            BoxWithConstraints(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                val width = if (spec.width >= spec.height) maxWidth else maxWidth.coerceAtMost(250.dp)
                if (videoUri != null) {
                    AndroidView(
                        factory = { ctx -> VideoView(ctx).also { videoView = it } },
                        modifier = Modifier.fillMaxWidth().then(if (spec.width < spec.height) Modifier.padding(horizontal = (maxWidth - width) / 2) else Modifier).aspectRatio(spec.width.toFloat() / spec.height.toFloat()).clip(RoundedCornerShape(16.dp)),
                        update = { videoView = it },
                    )
                } else {
                    MockComposition(spec, Modifier.fillMaxWidth().then(if (spec.width < spec.height) Modifier.padding(horizontal = (maxWidth - width) / 2) else Modifier).aspectRatio(spec.width.toFloat() / spec.height.toFloat()))
                }
            }
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Text(if (videoUri == null) "Mock preview · belum dirender" else "Memutar video lokal", Modifier.weight(1f), style = MaterialTheme.typography.labelSmall, color = Color.LightGray)
                OutlinedButton(onClick = onPick) { Text(if (videoUri == null) "Pilih MP4" else "Ganti video") }
            }
        }
    }
}

@Composable
private fun MockComposition(spec: RemotionSpec, modifier: Modifier = Modifier) {
    val transition = rememberInfiniteTransition(label = "preview-pulse")
    val pulse by transition.animateFloat(initialValue = 0.84f, targetValue = 1f, animationSpec = infiniteRepeatable(tween(1100, easing = FastOutSlowInEasing), RepeatMode.Reverse), label = "pulse")
    Box(modifier.clip(RoundedCornerShape(16.dp)).background(Brush.linearGradient(listOf(Color(0xFF12192A), Color(0xFF27204B), Color(0xFF102F38)))).border(1.dp, Color(0xFF54647A), RoundedCornerShape(16.dp))) {
        Canvas(Modifier.matchParentSize()) {
            val step = size.width / 9f
            for (x in 1..8) drawLine(Color.White.copy(alpha = 0.035f), Offset(step * x, 0f), Offset(step * x, size.height), strokeWidth = 1.dp.toPx())
            for (y in 1..12) drawLine(Color.White.copy(alpha = 0.035f), Offset(0f, size.height * y / 13f), Offset(size.width, size.height * y / 13f), strokeWidth = 1.dp.toPx())
            drawCircle(Brush.radialGradient(listOf(NeonMint.copy(alpha = 0.55f * pulse), NeonBlue.copy(alpha = 0.04f), Color.Transparent), center = Offset(size.width * 0.72f, size.height * 0.28f), radius = size.width * 0.55f), radius = size.width * 0.55f, center = Offset(size.width * 0.72f, size.height * 0.28f))
            drawRoundRect(Color.White.copy(alpha = 0.18f), Offset(size.width * 0.12f, size.height * 0.68f), androidx.compose.ui.geometry.Size(size.width * 0.76f, size.height * 0.012f), cornerRadius = androidx.compose.ui.geometry.CornerRadius(12f))
            drawRoundRect(NeonMint.copy(alpha = 0.9f), Offset(size.width * 0.12f, size.height * 0.68f), androidx.compose.ui.geometry.Size(size.width * (0.32f + 0.42f * pulse), size.height * 0.012f), cornerRadius = androidx.compose.ui.geometry.CornerRadius(12f))
            drawCircle(Color.White.copy(alpha = 0.2f), radius = size.width * 0.14f, center = Offset(size.width * 0.5f, size.height * 0.43f), style = Stroke(width = 1.5.dp.toPx()))
        }
        Column(Modifier.align(Alignment.TopStart).padding(16.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Surface(color = NeonMint.copy(alpha = 0.15f), shape = RoundedCornerShape(99.dp)) {
                Text("REMOTION  ·  LIVE", Modifier.padding(horizontal = 9.dp, vertical = 4.dp), color = NeonMint, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
            }
            Spacer(Modifier.height(5.dp))
            Text("CREATE\nIN MOTION", color = Color.White, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Black, lineHeight = MaterialTheme.typography.headlineSmall.lineHeight)
            Text("${spec.width} × ${spec.height}  /  ${spec.fps} fps", color = Color.LightGray, style = MaterialTheme.typography.labelSmall)
        }
        Surface(Modifier.align(Alignment.BottomEnd).padding(12.dp), color = Color.Black.copy(alpha = 0.55f), shape = RoundedCornerShape(99.dp)) {
            Text("00:${spec.durationSeconds.toString().padStart(2, '0')}", Modifier.padding(horizontal = 9.dp, vertical = 5.dp), color = Color.White, style = MaterialTheme.typography.labelSmall)
        }
    }
}
