package id.remotion.aistudio.data

import org.json.JSONArray
import org.json.JSONObject

enum class Provider(val label: String, val defaultBaseUrl: String) {
    GEMINI("Google Gemini", "https://generativelanguage.googleapis.com/v1beta"),
    OPENAI("OpenAI", "https://api.openai.com/v1"),
    OPENROUTER("OpenRouter", "https://openrouter.ai/api/v1"),
    GROQ("Groq · free tier", "https://api.groq.com/openai/v1"),
    CEREBRAS("Cerebras · free trial", "https://api.cerebras.ai/v1"),
}

data class ProviderConfig(
    val apiKey: String,
    val modelId: String,
    val baseUrl: String,
    val enabled: Boolean = true,
    /** Additional OpenRouter keys, serialized only inside the AES-GCM encrypted config blob. */
    val apiKeys: List<String> = emptyList(),
    /** Explicit trust acknowledgement for non-provider hosts; persisted only inside the encrypted blob. */
    val allowCustomHost: Boolean = false,
)

data class AppSettings(
    val configs: Map<Provider, ProviderConfig> = emptyMap(),
    val defaultProvider: Provider? = null,
    val fallbackOrder: List<Provider> = Provider.entries,
)

data class TokenUsage(
    val input: Int? = null,
    val output: Int? = null,
    val total: Int? = null,
) {
    fun display(): String = buildList {
        input?.let { add("masuk $it") }
        output?.let { add("keluar $it") }
        total?.let { add("total $it") }
    }.joinToString(" · ").ifBlank { "Tidak dilaporkan provider" }
}

data class ApiDiagnostic(
    val provider: Provider,
    val modelId: String,
    val state: ConnectionState,
    val httpStatus: Int?,
    val latencyMs: Long?,
    val usage: TokenUsage?,
    val requestId: String?,
    val message: String,
    val testedAt: String,
)

enum class ConnectionState(val label: String) {
    NOT_CONFIGURED("Belum dikonfigurasi"),
    TESTING("Sedang menguji"),
    CONNECTED("Terhubung"),
    INVALID_KEY("API key tidak valid"),
    INSUFFICIENT_QUOTA("Kuota/kredit tidak cukup"),
    RATE_LIMITED("Dibatasi sementara (rate limit)"),
    MODEL_NOT_FOUND("Model tidak ditemukan"),
    UNSUPPORTED_MODEL("Model/permintaan tidak didukung"),
    NETWORK_ERROR("Gangguan jaringan"),
    SERVER_ERROR("Gangguan server provider"),
    UNKNOWN_ERROR("Kesalahan tidak dikenal"),
}

internal fun AppSettings.toJson(): JSONObject = JSONObject().apply {
    val providerJson = JSONObject()
    configs.forEach { (provider, config) ->
        providerJson.put(provider.name, JSONObject().apply {
            put("apiKey", config.apiKey)
            put("modelId", config.modelId)
            put("baseUrl", config.baseUrl)
            put("enabled", config.enabled)
            put("apiKeys", JSONArray().apply { config.apiKeys.forEach { put(it) } })
            put("allowCustomHost", config.allowCustomHost)
        })
    }
    put("configs", providerJson)
    put("defaultProvider", defaultProvider?.name ?: JSONObject.NULL)
    put("fallbackOrder", JSONArray().apply { fallbackOrder.forEach { put(it.name) } })
}

internal fun appSettingsFromJson(json: JSONObject): AppSettings {
    val configs = buildMap {
        val encoded = json.optJSONObject("configs") ?: JSONObject()
        Provider.entries.forEach { provider ->
            val entry = encoded.optJSONObject(provider.name) ?: return@forEach
            val key = entry.optString("apiKey").takeIf { it.isNotBlank() } ?: return@forEach
            put(provider, ProviderConfig(
                apiKey = key,
                modelId = entry.optString("modelId"),
                baseUrl = entry.optString("baseUrl", provider.defaultBaseUrl),
                enabled = entry.optBoolean("enabled", true),
                apiKeys = entry.optJSONArray("apiKeys")?.let { keys ->
                    buildList { for (i in 0 until keys.length()) keys.optString(i).trim().takeIf(String::isNotBlank)?.let(::add) }
                }.orEmpty(),
                allowCustomHost = entry.optBoolean("allowCustomHost", false),
            ))
        }
    }
    val orderJson = json.optJSONArray("fallbackOrder")
    val storedOrder = buildList {
        if (orderJson != null) for (index in 0 until orderJson.length()) {
            runCatching { Provider.valueOf(orderJson.getString(index)) }.getOrNull()?.let(::add)
        }
    }
    val default = json.optString("defaultProvider").takeIf { it.isNotBlank() && it != "null" }
        ?.let { runCatching { Provider.valueOf(it) }.getOrNull() }
    return AppSettings(
        configs = configs,
        defaultProvider = default,
        fallbackOrder = (storedOrder + Provider.entries).distinct(),
    )
}
