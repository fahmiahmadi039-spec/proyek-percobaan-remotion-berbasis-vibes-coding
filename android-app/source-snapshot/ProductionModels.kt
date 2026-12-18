package id.remotion.aistudio.agents

import org.json.JSONObject

enum class VideoDestination(val label: String) {
    TIKTOK("TikTok"), INSTAGRAM_REELS("Instagram Reels"), YOUTUBE_SHORTS("YouTube Shorts"),
    YOUTUBE("YouTube"), CUSTOM("Custom"),
}

data class RemotionSpec(
    val destination: VideoDestination = VideoDestination.TIKTOK,
    val width: Int = 1080,
    val height: Int = 1920,
    val fps: Int = 30,
    val durationSeconds: Int = 30,
) {
    val totalFrames: Int get() = fps.coerceIn(1, 120) * durationSeconds.coerceIn(1, 900)
    val aspectLabel: String get() = when {
        width == height -> "1:1"
        width.toLong() * 16 == height.toLong() * 9 -> "9:16"
        width.toLong() * 4 == height.toLong() * 3 -> "3:4"
        width.toLong() * 9 == height.toLong() * 16 -> "16:9"
        else -> "$width:$height"
    }
}

data class ProductionPreset(
    val id: String,
    val destination: VideoDestination,
    val title: String,
    val width: Int,
    val height: Int,
    val fps: Int,
    val durationSeconds: Int,
)

val productionPresets = listOf(
    ProductionPreset("tt-30", VideoDestination.TIKTOK, "TikTok · Smooth", 1080, 1920, 30, 30),
    ProductionPreset("tt-60", VideoDestination.TIKTOK, "TikTok · 60 fps", 1080, 1920, 60, 15),
    ProductionPreset("tt-60s", VideoDestination.TIKTOK, "TikTok · 60 detik", 1080, 1920, 30, 60),
    ProductionPreset("ig-30", VideoDestination.INSTAGRAM_REELS, "Reels · Standard", 1080, 1920, 30, 30),
    ProductionPreset("ig-60", VideoDestination.INSTAGRAM_REELS, "Reels · 60 fps", 1080, 1920, 60, 30),
    ProductionPreset("short-30", VideoDestination.YOUTUBE_SHORTS, "Shorts · Standard", 1080, 1920, 30, 30),
    ProductionPreset("short-60", VideoDestination.YOUTUBE_SHORTS, "Shorts · 60 fps", 1080, 1920, 60, 30),
    ProductionPreset("yt-1080-30", VideoDestination.YOUTUBE, "YouTube · 1080p", 1920, 1080, 30, 60),
    ProductionPreset("yt-1080-60", VideoDestination.YOUTUBE, "YouTube · 1080p 60 fps", 1920, 1080, 60, 60),
    ProductionPreset("yt-4k-30", VideoDestination.YOUTUBE, "YouTube · 4K", 3840, 2160, 30, 60),
)

internal fun RemotionSpec.toJson(): JSONObject = JSONObject().apply {
    put("destination", destination.name)
    put("width", width)
    put("height", height)
    put("fps", fps)
    put("durationSeconds", durationSeconds)
}

internal fun remotionSpecFromJson(json: JSONObject?): RemotionSpec {
    if (json == null) return RemotionSpec()
    return RemotionSpec(
        destination = runCatching { VideoDestination.valueOf(json.optString("destination")) }
            .getOrDefault(VideoDestination.CUSTOM),
        width = json.optInt("width", 1080).coerceIn(144, 7680),
        height = json.optInt("height", 1920).coerceIn(144, 7680),
        fps = json.optInt("fps", 30).coerceIn(1, 120),
        durationSeconds = json.optInt("durationSeconds", 30).coerceIn(1, 900),
    )
}
