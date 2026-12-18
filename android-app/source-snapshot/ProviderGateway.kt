package id.remotion.aistudio.network

import id.remotion.aistudio.data.ApiDiagnostic
import id.remotion.aistudio.data.ConnectionState
import id.remotion.aistudio.data.Provider
import id.remotion.aistudio.data.ProviderConfig
import id.remotion.aistudio.data.TokenUsage
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.channels.trySendBlocking
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.withContext
import okhttp3.Call
import okhttp3.Callback
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Response
import okhttp3.RequestBody.Companion.toRequestBody
import okhttp3.HttpUrl.Companion.toHttpUrlOrNull
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.time.Instant
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicInteger
import java.security.MessageDigest
import java.util.concurrent.ConcurrentHashMap

class ProviderGateway {
    private val openRouterKeyIndex = AtomicInteger(0)
    private val invalidOpenRouterKeys = ConcurrentHashMap.newKeySet<String>()
    private val client = OkHttpClient.Builder()
        .followRedirects(false)
        .followSslRedirects(false)
        .connectTimeout(20, TimeUnit.SECONDS)
        .readTimeout(45, TimeUnit.SECONDS)
        .writeTimeout(20, TimeUnit.SECONDS)
        .callTimeout(60, TimeUnit.SECONDS)
        .build()

    suspend fun generate(provider: Provider, config: ProviderConfig, systemPrompt: String, input: String): GenerationResult = withContext(Dispatchers.IO) {
        val requestConfig = rotateOpenRouterKey(provider, config)
        validate(requestConfig)
        require(input.isNotBlank()) { "Input agent tidak boleh kosong." }
        val started = System.nanoTime()
        val request = when (provider) {
            Provider.GEMINI -> GeminiAdapter.generate(requestConfig, systemPrompt, input)
            Provider.OPENAI -> OpenAiAdapter.generate(requestConfig, systemPrompt, input)
            Provider.OPENROUTER, Provider.GROQ, Provider.CEREBRAS -> OpenRouterAdapter.generate(provider, requestConfig, systemPrompt, input)
        }
        try {
            client.newCall(request).execute().use { response ->
                val body = response.body?.string().orEmpty()
                val requestId = response.header("x-request-id") ?: response.header("request-id") ?: response.header("x-openrouter-id")
                val elapsed = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - started)
                if (!response.isSuccessful) {
                    val error = when (provider) {
                        Provider.GEMINI -> GeminiAdapter.error(body)
                        Provider.OPENAI -> OpenAiAdapter.error(body)
                        Provider.OPENROUTER, Provider.GROQ, Provider.CEREBRAS -> OpenRouterAdapter.error(body)
                    }
                    val state = classify(response.code, error)
                    rememberInvalidOpenRouterKey(provider, requestConfig, state)
                    throw ProviderRequestException(state, error.ifBlank { "Provider mengembalikan HTTP ${response.code}." }, response.code, elapsed, requestId)
                }
                val parsed = when (provider) {
                    Provider.GEMINI -> GeminiAdapter.parse(body)
                    Provider.OPENAI -> OpenAiAdapter.parse(body)
                    Provider.OPENROUTER, Provider.GROQ, Provider.CEREBRAS -> OpenRouterAdapter.parse(body)
                }
                if (parsed.text.isBlank()) throw ProviderRequestException(ConnectionState.UNKNOWN_ERROR,
                    "Provider tidak mengembalikan teks generasi.", response.code, elapsed, requestId)
                GenerationResult(parsed.text, parsed.usage, requestId ?: parsed.responseId, response.code, elapsed)
            }
        } catch (failure: ProviderRequestException) {
            throw failure
        } catch (failure: IOException) {
            throw ProviderRequestException(ConnectionState.NETWORK_ERROR,
                "Tidak dapat menjangkau provider. Periksa jaringan.", null,
                TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - started), null, failure)
        }
    }

    @OptIn(ExperimentalCoroutinesApi::class)
    fun stream(provider: Provider, config: ProviderConfig, systemPrompt: String, input: String): Flow<GenerationEvent> = callbackFlow {
        val requestConfig = rotateOpenRouterKey(provider, config)
        validate(requestConfig)
        require(input.isNotBlank()) { "Input agent tidak boleh kosong." }
        val started = System.nanoTime()
        val request = when (provider) {
            Provider.GEMINI -> GeminiAdapter.stream(requestConfig, systemPrompt, input)
            Provider.OPENAI -> OpenAiAdapter.stream(requestConfig, systemPrompt, input)
            Provider.OPENROUTER, Provider.GROQ, Provider.CEREBRAS -> OpenRouterAdapter.stream(provider, requestConfig, systemPrompt, input)
        }
        val streamingClient = client.newBuilder()
            .readTimeout(0, TimeUnit.MILLISECONDS)
            .callTimeout(5, TimeUnit.MINUTES)
            .build()
        val call = streamingClient.newCall(request)
        call.enqueue(object : Callback {
            override fun onFailure(call: Call, e: IOException) {
                if (!call.isCanceled()) trySendBlocking(GenerationEvent.Failed(
                    ProviderRequestException(ConnectionState.NETWORK_ERROR,
                        "Stream terputus. Periksa jaringan lalu lanjutkan task.", null,
                        TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - started), null, e)))
                close()
            }

            override fun onResponse(call: Call, response: Response) {
                response.use { res ->
                    val requestId = res.header("x-request-id") ?: res.header("request-id") ?: res.header("x-openrouter-id")
                    if (!res.isSuccessful) {
                        val body = res.body?.string().orEmpty()
                        val message = when (provider) {
                            Provider.GEMINI -> GeminiAdapter.error(body)
                            Provider.OPENAI -> OpenAiAdapter.error(body)
                            Provider.OPENROUTER, Provider.GROQ, Provider.CEREBRAS -> OpenRouterAdapter.error(body)
                        }
                        val state = classify(res.code, message)
                        rememberInvalidOpenRouterKey(provider, requestConfig, state)
                        trySendBlocking(GenerationEvent.Failed(ProviderRequestException(
                            state, message.ifBlank { "Provider mengembalikan HTTP ${res.code}." },
                            res.code, TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - started), requestId)))
                        close()
                        return
                    }
                    val source = res.body?.source()
                    if (source == null) {
                        trySendBlocking(GenerationEvent.Failed(ProviderRequestException(
                            ConnectionState.UNKNOWN_ERROR, "Provider membuka stream tanpa response body.",
                            res.code, null, requestId)))
                        close()
                        return
                    }
                    val data = StringBuilder()
                    var latestUsage: TokenUsage? = null
                    var latestId: String? = null
                    var receivedText = false
                    var complete = false
                    try {
                        while (!source.exhausted() && !call.isCanceled()) {
                            val line = source.readUtf8Line() ?: break
                            if (line.isEmpty()) {
                                val payload = data.toString().trim()
                                data.setLength(0)
                                if (payload.isNotEmpty()) {
                                    if (payload == "[DONE]") complete = true
                                    else {
                                        val piece = parseStream(provider, payload)
                                        piece.error?.let { error ->
                                            trySendBlocking(GenerationEvent.Failed(ProviderRequestException(
                                                ConnectionState.UNKNOWN_ERROR, error, res.code,
                                                TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - started), requestId)))
                                            complete = true
                                        }
                                        if (!piece.delta.isNullOrEmpty()) {
                                            receivedText = true
                                            trySendBlocking(GenerationEvent.Delta(piece.delta))
                                        }
                                        latestUsage = piece.usage ?: latestUsage
                                        latestId = piece.responseId ?: latestId
                                        if (piece.complete) complete = true
                                    }
                                }
                                if (complete) break
                            } else if (line.startsWith("data:")) {
                                if (data.isNotEmpty()) data.append('\n')
                                data.append(line.removePrefix("data:").trimStart())
                            }
                        }
                        if (data.isNotEmpty() && !complete) {
                            val payload = data.toString().trim()
                            if (payload.isNotEmpty() && payload != "[DONE]") {
                                val piece = parseStream(provider, payload)
                                if (!piece.delta.isNullOrEmpty()) { receivedText = true; trySendBlocking(GenerationEvent.Delta(piece.delta)) }
                                latestUsage = piece.usage ?: latestUsage
                                latestId = piece.responseId ?: latestId
                            }
                        }
                        if (receivedText) trySendBlocking(GenerationEvent.Completed(
                            usage = latestUsage, requestId = requestId ?: latestId,
                            httpStatus = res.code,
                            latencyMs = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - started)))
                        else if (!call.isCanceled()) trySendBlocking(GenerationEvent.Failed(ProviderRequestException(
                            ConnectionState.UNKNOWN_ERROR, "Stream selesai tanpa teks generasi.", res.code,
                            TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - started), requestId)))
                    } catch (e: IOException) {
                        if (!call.isCanceled()) trySendBlocking(GenerationEvent.Failed(ProviderRequestException(
                            ConnectionState.NETWORK_ERROR, "Stream terputus. Output parsial tersimpan; task dapat dilanjutkan.",
                            res.code, TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - started), requestId, e)))
                    } finally {
                        close()
                    }
                }
            }
        })
        awaitClose { call.cancel() }
    }

    suspend fun test(provider: Provider, config: ProviderConfig): ApiDiagnostic = withContext(Dispatchers.IO) {
        val requestConfig = rotateOpenRouterKey(provider, config)
        validate(requestConfig)
        val started = System.nanoTime()
        val request = when (provider) {
            Provider.GEMINI -> GeminiAdapter.build(requestConfig)
            Provider.OPENAI -> OpenAiAdapter.build(requestConfig)
            Provider.OPENROUTER, Provider.GROQ, Provider.CEREBRAS -> OpenRouterAdapter.build(provider, requestConfig)
        }
        try {
            client.newCall(request).execute().use { response ->
                val responseText = response.body?.string().orEmpty()
                val requestId = response.header("x-request-id")
                    ?: response.header("request-id")
                    ?: response.header("x-openrouter-id")
                val elapsed = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - started)
                if (!response.isSuccessful) {
                    val error = when (provider) {
                        Provider.GEMINI -> GeminiAdapter.error(responseText)
                        Provider.OPENAI -> OpenAiAdapter.error(responseText)
                        Provider.OPENROUTER, Provider.GROQ, Provider.CEREBRAS -> OpenRouterAdapter.error(responseText)
                    }
                    val state = classify(response.code, error)
                    rememberInvalidOpenRouterKey(provider, requestConfig, state)
                    throw ProviderRequestException(
                        state,
                        error.ifBlank { "Provider mengembalikan HTTP ${response.code}." },
                        response.code,
                        elapsed,
                        requestId,
                    )
                }
                val parsed = when (provider) {
                    Provider.GEMINI -> GeminiAdapter.parse(responseText)
                    Provider.OPENAI -> OpenAiAdapter.parse(responseText)
                    Provider.OPENROUTER, Provider.GROQ, Provider.CEREBRAS -> OpenRouterAdapter.parse(responseText)
                }
                if (parsed.text.isBlank()) {
                    throw ProviderRequestException(
                        ConnectionState.UNKNOWN_ERROR,
                        "Provider merespons, tetapi tidak mengembalikan teks generasi.",
                        response.code,
                        elapsed,
                        requestId,
                    )
                }
                ApiDiagnostic(
                    provider = provider,
                    modelId = requestConfig.modelId,
                    state = ConnectionState.CONNECTED,
                    httpStatus = response.code,
                    latencyMs = elapsed,
                    usage = parsed.usage,
                    requestId = requestId ?: parsed.responseId,
                    message = "Generasi nyata berhasil: ${parsed.text.take(140)}",
                    testedAt = Instant.now().toString(),
                )
            }
        } catch (failure: ProviderRequestException) {
            throw failure
        } catch (failure: IOException) {
            throw ProviderRequestException(
                ConnectionState.NETWORK_ERROR,
                "Tidak dapat menjangkau provider. Periksa jaringan dan Base URL.",
                null,
                TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - started),
                null,
                failure,
            )
        }
    }

    /** Discovery is advisory only; a successful generation request remains the connection test. */
    suspend fun discoverModels(provider: Provider, apiKey: String, baseUrl: String): List<String> = withContext(Dispatchers.IO) {
        require(apiKey.isNotBlank()) { "API Key wajib diisi untuk mencari model." }
        val parsed = baseUrl.trim().trimEnd('/').toHttpUrlOrNull()
        require(parsed != null && parsed.scheme == "https") { "Base URL harus URL HTTPS yang valid." }
        val requestBuilder = Request.Builder().url("${baseUrl.trim().trimEnd('/')}/models")
                when (provider) {
                    Provider.GEMINI -> requestBuilder.header("x-goog-api-key", apiKey)
                    else -> requestBuilder.header("Authorization", "Bearer $apiKey")
                }
        client.newCall(requestBuilder.get().build()).execute().use { response ->
            val body = response.body?.string().orEmpty()
            if (!response.isSuccessful) {
                val error = when (provider) {
                    Provider.GEMINI -> GeminiAdapter.error(body)
                    Provider.OPENAI -> OpenAiAdapter.error(body)
                    Provider.OPENROUTER, Provider.GROQ, Provider.CEREBRAS -> OpenRouterAdapter.error(body)
                }
                throw ProviderRequestException(classify(response.code, error), error.ifBlank { "Gagal mengambil daftar model." }, response.code, null, response.header("x-request-id"))
            }
            val root = JSONObject(body)
            val ids = when (provider) {
                Provider.GEMINI -> {
                    val models = root.optJSONArray("models") ?: JSONArray()
                    buildList {
                        for (index in 0 until models.length()) {
                            val item = models.optJSONObject(index) ?: continue
                            val methods = item.optJSONArray("supportedGenerationMethods")
                            if (methods == null || (0 until methods.length()).any { methods.optString(it) == "generateContent" }) {
                                item.optString("name").removePrefix("models/").takeIf { it.isNotBlank() }?.let(::add)
                            }
                        }
                    }
                }
                else -> {
                    val models = root.optJSONArray("data") ?: JSONArray()
                    buildList {
                        for (index in 0 until models.length()) {
                            models.optJSONObject(index)?.optString("id")?.takeIf { it.isNotBlank() }?.let(::add)
                        }
                    }
                }
            }
            ids.distinct().sorted()
        }
    }

    suspend fun discoverOpenRouterCatalog(baseUrl: String = Provider.OPENROUTER.defaultBaseUrl): List<OpenRouterModel> = withContext(Dispatchers.IO) {
        val parsed = baseUrl.trim().trimEnd('/').toHttpUrlOrNull()
            ?: throw IllegalArgumentException("Base URL OpenRouter tidak valid.")
        require(parsed.scheme == "https") { "Base URL harus HTTPS." }
        val url = parsed.newBuilder().addPathSegment("models").build()
        client.newCall(Request.Builder().url(url).get().build()).execute().use { response ->
            val body = response.body?.string().orEmpty()
            if (!response.isSuccessful) throw ProviderRequestException(
                classify(response.code, OpenRouterAdapter.error(body)), OpenRouterAdapter.error(body).ifBlank { "Katalog OpenRouter tidak tersedia." },
                response.code, null, response.header("x-request-id"))
            val rows = JSONObject(body).optJSONArray("data") ?: JSONArray()
            buildList {
                for (i in 0 until rows.length()) {
                    val row = rows.optJSONObject(i) ?: continue
                    val pricing = row.optJSONObject("pricing") ?: JSONObject()
                    val inputPrice = pricing.optString("prompt").toDoubleOrNull()
                    val outputPrice = pricing.optString("completion").toDoubleOrNull()
                    val modelId = row.optString("id").takeIf(String::isNotBlank) ?: continue
                    add(OpenRouterModel(
                        id = modelId,
                        name = row.optString("name").ifBlank { modelId },
                        contextLength = row.optInt("context_length").takeIf { it > 0 },
                        inputPricePerToken = inputPrice,
                        outputPricePerToken = outputPrice,
                        free = modelId.endsWith(":free") || (inputPrice == 0.0 && outputPrice == 0.0),
                    ))
                }
            }.sortedWith(compareByDescending<OpenRouterModel> { it.free }.thenBy { it.name.lowercase() })
        }
    }

    private fun rotateOpenRouterKey(provider: Provider, config: ProviderConfig): ProviderConfig {
        if (provider != Provider.OPENROUTER) return config
        val keys = (listOf(config.apiKey) + config.apiKeys).map(String::trim).filter(String::isNotBlank).distinct()
        val available = keys.filterNot { keyFingerprint(it) in invalidOpenRouterKeys }
        if (available.isEmpty()) return config.copy(apiKey = "")
        val index = Math.floorMod(openRouterKeyIndex.getAndIncrement(), available.size)
        return config.copy(apiKey = available[index])
    }

    private fun rememberInvalidOpenRouterKey(provider: Provider, config: ProviderConfig, state: ConnectionState) {
        if (provider == Provider.OPENROUTER && state == ConnectionState.INVALID_KEY && config.apiKey.isNotBlank()) {
            invalidOpenRouterKeys += keyFingerprint(config.apiKey)
        }
    }

    private fun keyFingerprint(key: String): String = MessageDigest.getInstance("SHA-256")
        .digest(key.toByteArray(Charsets.UTF_8)).joinToString("") { "%02x".format(it) }

    private fun validate(config: ProviderConfig) {
        require(config.apiKey.isNotBlank()) { "API Key belum diisi atau semua key OpenRouter di pool gagal validasi." }
        require(config.modelId.isNotBlank()) { "Model ID wajib diisi. Masukkan ID model secara manual." }
        val parsed = config.baseUrl.trim().trimEnd('/').toHttpUrlOrNull()
        require(parsed != null && parsed.scheme == "https") { "Base URL harus URL HTTPS yang valid." }
    }

    private fun classify(code: Int, message: String): ConnectionState {
        val text = message.lowercase()
        return when {
            code == 402 || text.contains("insufficient_quota") || text.contains("quota exceeded") || text.contains("quota") || text.contains("billing") || text.contains("credit balance") -> ConnectionState.INSUFFICIENT_QUOTA
            code == 401 || code == 403 || text.contains("api key not valid") || text.contains("invalid api key") || text.contains("api_key_invalid") || text.contains("invalid key") || text.contains("unauthorized") -> ConnectionState.INVALID_KEY
            code == 429 -> ConnectionState.RATE_LIMITED
            code == 404 || text.contains("model not found") || text.contains("model_not_found") -> ConnectionState.MODEL_NOT_FOUND
            code == 400 || code == 422 -> ConnectionState.UNSUPPORTED_MODEL
            code >= 500 -> ConnectionState.SERVER_ERROR
            else -> ConnectionState.UNKNOWN_ERROR
        }
    }
}

class ProviderRequestException(
    val state: ConnectionState,
    override val message: String,
    val httpStatus: Int?,
    val latencyMs: Long?,
    val requestId: String?,
    cause: Throwable? = null,
) : Exception(message, cause)

data class GenerationResult(
    val text: String,
    val usage: TokenUsage?,
    val requestId: String?,
    val httpStatus: Int,
    val latencyMs: Long,
)

data class OpenRouterModel(
    val id: String,
    val name: String,
    val contextLength: Int?,
    val inputPricePerToken: Double?,
    val outputPricePerToken: Double?,
    val free: Boolean,
)

fun ProviderGateway.generateFlow(provider: Provider, config: ProviderConfig, systemPrompt: String, input: String, streaming: Boolean): Flow<GenerationEvent> =
    if (streaming) stream(provider, config, systemPrompt, input)
    else flow {
        val result = generate(provider, config, systemPrompt, input)
        emit(GenerationEvent.Delta(result.text))
        emit(GenerationEvent.Completed(result.usage, result.requestId, result.httpStatus, result.latencyMs))
    }

private data class ParsedGeneration(
    val text: String,
    val usage: TokenUsage?,
    val responseId: String? = null,
)

private fun jsonBody(value: JSONObject) = value.toString().toRequestBody("application/json; charset=utf-8".toMediaType())
private fun base(config: ProviderConfig) = config.baseUrl.trim().trimEnd('/')

private object GeminiAdapter {
    fun build(config: ProviderConfig): Request {
        return generate(config, "", "Reply with exactly: API connection successful", 32)
    }

    fun generate(config: ProviderConfig, system: String, input: String, maxOutputTokens: Int = 4096): Request {
        val model = config.modelId.trim()
        require('/' !in model) { "ID model Gemini tidak boleh berisi garis miring." }
        val url = "${base(config)}/models/$model:generateContent".toHttpUrlOrNull()
            ?: throw IllegalArgumentException("Base URL Gemini tidak valid.")
        val payload = JSONObject().apply {
            if (system.isNotBlank()) put("systemInstruction", JSONObject().put("parts", JSONArray().put(JSONObject().put("text", system))))
            put("contents", JSONArray().put(JSONObject().put("parts", JSONArray().put(JSONObject().put("text", input)))))
            put("generationConfig", JSONObject().put("maxOutputTokens", maxOutputTokens).put("temperature", 0.2))
        }
        return Request.Builder().url(url).header("x-goog-api-key", config.apiKey)
            .post(jsonBody(payload)).build()
    }

    fun stream(config: ProviderConfig, system: String, input: String): Request {
        val model = config.modelId.trim()
        require('/' !in model) { "ID model Gemini tidak boleh berisi garis miring." }
        val url = "${base(config)}/models/$model:streamGenerateContent".toHttpUrlOrNull()
            ?.newBuilder()?.addQueryParameter("alt", "sse")?.build()
            ?: throw IllegalArgumentException("URL streaming Gemini tidak valid.")
        val payload = JSONObject().apply {
            if (system.isNotBlank()) put("systemInstruction", JSONObject().put("parts", JSONArray().put(JSONObject().put("text", system))))
            put("contents", JSONArray().put(JSONObject().put("parts", JSONArray().put(JSONObject().put("text", input)))))
            put("generationConfig", JSONObject().put("maxOutputTokens", 4096))
        }
        return Request.Builder().url(url).header("x-goog-api-key", config.apiKey).post(jsonBody(payload)).build()
    }

    fun parse(body: String): ParsedGeneration {
        val root = JSONObject(body)
        val candidates = root.optJSONArray("candidates") ?: JSONArray()
        val text = buildString {
            for (i in 0 until candidates.length()) {
                val parts = candidates.optJSONObject(i)?.optJSONObject("content")?.optJSONArray("parts") ?: continue
                for (j in 0 until parts.length()) append(parts.optJSONObject(j)?.optString("text").orEmpty())
            }
        }
        val usage = root.optJSONObject("usageMetadata")?.let {
            TokenUsage(it.optInt("promptTokenCount").takeIf { n -> n > 0 },
                it.optInt("candidatesTokenCount").takeIf { n -> n > 0 },
                it.optInt("totalTokenCount").takeIf { n -> n > 0 })
        }
        return ParsedGeneration(text, usage)
    }

    fun error(body: String) = runCatching { JSONObject(body).optJSONObject("error")?.optString("message").orEmpty() }
        .getOrDefault("Kesalahan dari Google Gemini.").take(300)
}

private object OpenAiAdapter {
    fun build(config: ProviderConfig): Request {
        return generate(config, "", "Reply with exactly: API connection successful", 32)
    }

    fun generate(config: ProviderConfig, system: String, input: String, maxOutputTokens: Int = 4096): Request {
        val payload = JSONObject().apply {
            put("model", config.modelId.trim())
            if (system.isNotBlank()) put("instructions", system)
            put("input", input)
            put("max_output_tokens", maxOutputTokens)
        }
        return Request.Builder().url("${base(config)}/responses")
            .header("Authorization", "Bearer ${config.apiKey}")
            .post(jsonBody(payload)).build()
    }

    fun stream(config: ProviderConfig, system: String, input: String): Request {
        val payload = JSONObject().apply {
            put("model", config.modelId.trim())
            if (system.isNotBlank()) put("instructions", system)
            put("input", input)
            put("max_output_tokens", 4096)
            put("stream", true)
        }
        return Request.Builder().url("${base(config)}/responses")
            .header("Authorization", "Bearer ${config.apiKey}")
            .header("Accept", "text/event-stream")
            .post(jsonBody(payload)).build()
    }

    fun parse(body: String): ParsedGeneration {
        val root = JSONObject(body)
        val output = root.optJSONArray("output") ?: JSONArray()
        val text = buildString {
            for (i in 0 until output.length()) {
                val content = output.optJSONObject(i)?.optJSONArray("content") ?: continue
                for (j in 0 until content.length()) {
                    val part = content.optJSONObject(j) ?: continue
                    if (part.optString("type") == "output_text") append(part.optString("text"))
                }
            }
        }
        val usage = root.optJSONObject("usage")?.let {
            val input = it.optInt("input_tokens").takeIf { n -> n > 0 }
            val outputTokens = it.optInt("output_tokens").takeIf { n -> n > 0 }
            TokenUsage(input, outputTokens, it.optInt("total_tokens").takeIf { n -> n > 0 } ?: listOfNotNull(input, outputTokens).sum().takeIf { n -> n > 0 })
        }
        return ParsedGeneration(text, usage, root.optString("id").takeIf { it.isNotBlank() })
    }

    fun error(body: String) = runCatching {
        JSONObject(body).optJSONObject("error")?.let { "${it.optString("message")} ${it.optString("code")}".trim() }.orEmpty()
    }.getOrDefault("Kesalahan dari OpenAI.").take(300)
}

private object OpenRouterAdapter {
    fun build(provider: Provider, config: ProviderConfig): Request {
        return generate(provider, config, "", "Reply with exactly: API connection successful", 32)
    }

    fun generate(provider: Provider, config: ProviderConfig, system: String, input: String, maxTokens: Int = 4096): Request {
        val messages = JSONArray()
        if (system.isNotBlank()) messages.put(JSONObject().put("role", "system").put("content", system))
        messages.put(JSONObject().put("role", "user").put("content", input))
        val payload = JSONObject().apply {
            put("model", config.modelId.trim())
            put("messages", messages)
            put("max_tokens", maxTokens)
            put("stream", false)
        }
        return requestBuilder(provider, config).post(jsonBody(payload)).build()
    }

    fun stream(provider: Provider, config: ProviderConfig, system: String, input: String): Request {
        val messages = JSONArray()
        if (system.isNotBlank()) messages.put(JSONObject().put("role", "system").put("content", system))
        messages.put(JSONObject().put("role", "user").put("content", input))
        val payload = JSONObject().apply {
            put("model", config.modelId.trim())
            put("messages", messages)
            put("max_tokens", 4096)
            put("stream", true)
            if (provider == Provider.OPENROUTER) put("stream_options", JSONObject().put("include_usage", true))
        }
        return requestBuilder(provider, config).header("Accept", "text/event-stream")
            .post(jsonBody(payload)).build()
    }

    private fun requestBuilder(provider: Provider, config: ProviderConfig): Request.Builder {
        val builder = Request.Builder().url("${base(config)}/chat/completions")
            .header("Authorization", "Bearer ${config.apiKey}")
        if (provider == Provider.OPENROUTER) builder
            .header("HTTP-Referer", "https://github.com")
            .header("X-Title", "Remotion AI Studio Android")
        return builder
    }

    fun parse(body: String): ParsedGeneration {
        val root = JSONObject(body)
        val choice = root.optJSONArray("choices")?.optJSONObject(0)
        val content = choice?.optJSONObject("message")?.opt("content")
        val text = when (content) {
            is String -> content
            is JSONArray -> buildString {
                for (i in 0 until content.length()) append(content.optJSONObject(i)?.optString("text").orEmpty())
            }
            else -> ""
        }
        val usage = root.optJSONObject("usage")?.let {
            TokenUsage(it.optInt("prompt_tokens").takeIf { n -> n > 0 },
                it.optInt("completion_tokens").takeIf { n -> n > 0 },
                it.optInt("total_tokens").takeIf { n -> n > 0 })
        }
        return ParsedGeneration(text, usage, root.optString("id").takeIf { it.isNotBlank() })
    }

    fun error(body: String) = runCatching {
        JSONObject(body).optJSONObject("error")?.let { error ->
            when (val message = error.opt("message")) {
                is String -> message
                is JSONObject -> message.optString("message")
                else -> "Kesalahan dari OpenRouter."
            }
        }.orEmpty()
    }.getOrDefault("Kesalahan dari OpenRouter.").take(300)
}


sealed interface GenerationEvent {
    data class Delta(val text: String) : GenerationEvent
    data class Completed(
        val usage: TokenUsage?,
        val requestId: String?,
        val httpStatus: Int,
        val latencyMs: Long,
    ) : GenerationEvent
    data class Failed(val error: ProviderRequestException) : GenerationEvent
}

private data class StreamPiece(
    val delta: String? = null,
    val usage: TokenUsage? = null,
    val responseId: String? = null,
    val complete: Boolean = false,
    val error: String? = null,
)

private fun parseStream(provider: Provider, payload: String): StreamPiece = runCatching {
    val root = JSONObject(payload)
    when (provider) {
        Provider.GEMINI -> {
            val candidate = root.optJSONArray("candidates")?.optJSONObject(0)
            val parts = candidate?.optJSONObject("content")?.optJSONArray("parts")
            val delta = buildString {
                if (parts != null) for (index in 0 until parts.length()) {
                    append(parts.optJSONObject(index)?.optString("text").orEmpty())
                }
            }.ifEmpty { null }
            val usage = root.optJSONObject("usageMetadata")?.let {
                TokenUsage(it.optInt("promptTokenCount").takeIf { n -> n > 0 },
                    it.optInt("candidatesTokenCount").takeIf { n -> n > 0 },
                    it.optInt("totalTokenCount").takeIf { n -> n > 0 })
            }
            StreamPiece(delta = delta, usage = usage, complete = candidate?.optString("finishReason")?.let { it.isNotBlank() && it != "null" } == true)
        }
        Provider.OPENAI -> {
            val type = root.optString("type")
            val response = root.optJSONObject("response")
            val usageJson = response?.optJSONObject("usage")
            val usage = usageJson?.let {
                val input = it.optInt("input_tokens").takeIf { n -> n > 0 }
                val output = it.optInt("output_tokens").takeIf { n -> n > 0 }
                TokenUsage(input, output, it.optInt("total_tokens").takeIf { n -> n > 0 } ?: listOfNotNull(input, output).sum().takeIf { n -> n > 0 })
            }
            StreamPiece(
                delta = if (type == "response.output_text.delta") root.optString("delta").takeIf { it.isNotEmpty() } else null,
                usage = usage,
                responseId = response?.optString("id")?.takeIf { !it.isNullOrBlank() && it != "null" },
                complete = type == "response.completed" || type == "response.incomplete",
                error = if (type == "error" || type == "response.failed") response?.optJSONObject("error")?.optString("message") ?: root.optJSONObject("error")?.optString("message") else null,
            )
        }
        Provider.OPENROUTER, Provider.GROQ, Provider.CEREBRAS -> {
            val error = root.optJSONObject("error")?.optString("message")
            val choice = root.optJSONArray("choices")?.optJSONObject(0)
            val finish = choice?.optString("finish_reason")?.let { it.isNotBlank() && it != "null" } == true
            val usageJson = root.optJSONObject("usage")
            val usage = usageJson?.let {
                TokenUsage(it.optInt("prompt_tokens").takeIf { n -> n > 0 },
                    it.optInt("completion_tokens").takeIf { n -> n > 0 },
                    it.optInt("total_tokens").takeIf { n -> n > 0 })
            }
            StreamPiece(
                delta = choice?.optJSONObject("delta")?.optString("content")?.takeIf { it.isNotEmpty() && it != "null" },
                usage = usage,
                responseId = root.optString("id").takeIf { it.isNotBlank() && it != "null" },
                complete = finish,
                error = error?.takeIf { it.isNotBlank() },
            )
        }
    }
}.getOrElse { StreamPiece(error = "Event stream provider tidak dapat diparse.") }
