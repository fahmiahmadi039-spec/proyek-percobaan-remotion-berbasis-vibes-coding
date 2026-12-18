package id.remotion.aistudio.agents

import id.remotion.aistudio.data.Provider
import id.remotion.aistudio.data.TokenUsage
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

enum class AgentRole(
    val title: String,
    val purpose: String,
    val dependencies: Set<AgentRole>,
) {
    PROJECT_PLANNER("Project Planner", "Ubah brief menjadi tujuan, ruang lingkup, risiko, dan kriteria hasil.", emptySet()),
    TASK_DECOMPOSER("Task Decomposer", "Pecah tujuan menjadi langkah teknis yang dapat dikerjakan.", setOf(PROJECT_PLANNER)),
    SCRIPT_WRITER("Script Writer", "Tulis naskah, alur, dan pesan inti yang sesuai brief.", setOf(TASK_DECOMPOSER)),
    STORYBOARD("Storyboard Agent", "Susun scene-by-scene dengan visual, timing, dan transisi.", setOf(TASK_DECOMPOSER)),
    ASSET_RESEARCHER("Asset Researcher", "Daftar aset yang diperlukan dan metadata/pencarian yang relevan; jangan mengarang hasil pencarian.", setOf(TASK_DECOMPOSER)),
    REMOTION_CODE_GENERATOR("Remotion Code Generator", "Rancang kode Remotion TypeScript berdasarkan naskah, storyboard, dan aset.", setOf(SCRIPT_WRITER, STORYBOARD, ASSET_RESEARCHER)),
    CODE_REVIEWER("Code Reviewer", "Tinjau kode, type safety, performa render, dan risiko runtime.", setOf(REMOTION_CODE_GENERATOR)),
    PREVIEW_INSPECTOR("Preview Inspector", "Periksa secara analitis perilaku preview berdasarkan bukti/brief yang tersedia; jangan mengklaim inspeksi visual tanpa frame.", setOf(REMOTION_CODE_GENERATOR)),
    CRITIC_AGENT("Critic Agent", "Nilai hasil terhadap brief, konsistensi, kejelasan, dan kekurangan yang tersisa.", setOf(CODE_REVIEWER, PREVIEW_INSPECTOR)),
    REVISION_AGENT("Revision Agent", "Buat revisi terarah dengan menjawab temuan reviewer dan critic.", setOf(CRITIC_AGENT)),
    PROJECT_COORDINATOR("Project Coordinator", "Rangkum status, keputusan, dependensi, dan langkah berikutnya.", setOf(REVISION_AGENT)),
}

enum class AgentNodeState { PENDING, RUNNING, COMPLETED, FAILED, INTERRUPTED }
enum class WorkflowState { DRAFT, RUNNING, COMPLETED, FAILED, PAUSED, INTERRUPTED }

data class AgentAssignment(val provider: Provider? = null, val modelId: String = "")

data class AgentSettings(
    val enabledRoles: Set<AgentRole> = AgentRole.entries.toSet(),
    val assignments: Map<AgentRole, AgentAssignment> = emptyMap(),
    val maxConcurrentAgents: Int = 2,
    val lowMemoryMode: Boolean = false,
    val streamingEnabled: Boolean = true,
    val fallbackEnabled: Boolean = false,
) {
    val effectiveConcurrency: Int get() = if (lowMemoryMode) 1 else maxConcurrentAgents.coerceIn(1, 4)
}

data class AgentNode(
    val role: AgentRole,
    val state: AgentNodeState = AgentNodeState.PENDING,
    val output: String = "",
    val error: String? = null,
    val provider: Provider? = null,
    val modelId: String = "",
    val usage: TokenUsage? = null,
    val requestId: String? = null,
    val httpStatus: Int? = null,
    val latencyMs: Long? = null,
    val checkpointAt: String? = null,
)

data class WorkflowTask(
    val id: String = UUID.randomUUID().toString(),
    val title: String,
    val brief: String,
    val createdAt: String,
    val updatedAt: String = createdAt,
    val state: WorkflowState = WorkflowState.DRAFT,
    val nodes: Map<AgentRole, AgentNode> = emptyMap(),
    val workflowSettings: AgentSettings? = null,
    val productionSpec: RemotionSpec = RemotionSpec(),
    val lastError: String? = null,
)

internal fun AgentSettings.toJson(): JSONObject = JSONObject().apply {
    put("enabled", JSONArray().apply { enabledRoles.forEach { put(it.name) } })
    put("maxConcurrentAgents", maxConcurrentAgents.coerceIn(1, 4))
    put("lowMemoryMode", lowMemoryMode)
    put("streamingEnabled", streamingEnabled)
    put("fallbackEnabled", fallbackEnabled)
    val modelMap = JSONObject()
    assignments.forEach { (role, assignment) ->
        modelMap.put(role.name, JSONObject().apply {
            put("provider", assignment.provider?.name ?: JSONObject.NULL)
            put("modelId", assignment.modelId)
        })
    }
    put("assignments", modelMap)
}

internal fun agentSettingsFromJson(json: JSONObject): AgentSettings {
    val enabled = json.optJSONArray("enabled")?.let { array ->
        buildSet {
            for (index in 0 until array.length()) runCatching { AgentRole.valueOf(array.getString(index)) }.getOrNull()?.let(::add)
        }
    } ?: AgentRole.entries.toSet()
    val assignments = buildMap {
        val map = json.optJSONObject("assignments") ?: JSONObject()
        AgentRole.entries.forEach { role ->
            val row = map.optJSONObject(role.name) ?: return@forEach
            val provider = row.optString("provider").takeIf { it.isNotBlank() && it != "null" }
                ?.let { runCatching { Provider.valueOf(it) }.getOrNull() }
            put(role, AgentAssignment(provider, row.optString("modelId")))
        }
    }
    return AgentSettings(
        enabledRoles = enabled,
        assignments = assignments,
        maxConcurrentAgents = json.optInt("maxConcurrentAgents", 2).coerceIn(1, 4),
        lowMemoryMode = json.optBoolean("lowMemoryMode", false),
        streamingEnabled = json.optBoolean("streamingEnabled", true),
        fallbackEnabled = json.optBoolean("fallbackEnabled", false),
    )
}

internal fun WorkflowTask.toJson(): JSONObject = JSONObject().apply {
    put("id", id)
    put("title", title)
    put("brief", brief)
    put("createdAt", createdAt)
    put("updatedAt", updatedAt)
    put("state", state.name)
    put("workflowSettings", workflowSettings?.toJson() ?: JSONObject.NULL)
    put("productionSpec", productionSpec.toJson())
    put("lastError", lastError ?: JSONObject.NULL)
    val nodeJson = JSONObject()
    nodes.forEach { (role, node) ->
        nodeJson.put(role.name, JSONObject().apply {
            put("state", node.state.name)
            put("output", node.output)
            put("error", node.error ?: JSONObject.NULL)
            put("provider", node.provider?.name ?: JSONObject.NULL)
            put("modelId", node.modelId)
            put("usage", node.usage?.let { u -> JSONObject().apply {
                put("input", u.input ?: JSONObject.NULL)
                put("output", u.output ?: JSONObject.NULL)
                put("total", u.total ?: JSONObject.NULL)
            } } ?: JSONObject.NULL)
            put("requestId", node.requestId ?: JSONObject.NULL)
            put("httpStatus", node.httpStatus ?: JSONObject.NULL)
            put("latencyMs", node.latencyMs ?: JSONObject.NULL)
            put("checkpointAt", node.checkpointAt ?: JSONObject.NULL)
        })
    }
    put("nodes", nodeJson)
}

internal fun workflowTaskFromJson(json: JSONObject): WorkflowTask {
    val nodes = buildMap {
        val rows = json.optJSONObject("nodes") ?: JSONObject()
        AgentRole.entries.forEach { role ->
            val row = rows.optJSONObject(role.name) ?: return@forEach
            val usage = row.optJSONObject("usage")?.let { u ->
                TokenUsage(u.optIntOrNull("input"), u.optIntOrNull("output"), u.optIntOrNull("total"))
            }
            put(role, AgentNode(
                role = role,
                state = runCatching { AgentNodeState.valueOf(row.optString("state")) }.getOrDefault(AgentNodeState.PENDING),
                output = row.optString("output"),
                error = row.optString("error").takeIf { it.isNotBlank() && it != "null" },
                provider = row.optString("provider").takeIf { it.isNotBlank() && it != "null" }?.let { runCatching { Provider.valueOf(it) }.getOrNull() },
                modelId = row.optString("modelId"),
                usage = usage,
                requestId = row.optString("requestId").takeIf { it.isNotBlank() && it != "null" },
                httpStatus = row.optIntOrNull("httpStatus"),
                latencyMs = row.optLongOrNull("latencyMs"),
                checkpointAt = row.optString("checkpointAt").takeIf { it.isNotBlank() && it != "null" },
            ))
        }
    }
    return WorkflowTask(
        id = json.optString("id"), title = json.optString("title"), brief = json.optString("brief"),
        createdAt = json.optString("createdAt"), updatedAt = json.optString("updatedAt"),
        state = runCatching { WorkflowState.valueOf(json.optString("state")) }.getOrDefault(WorkflowState.DRAFT),
        nodes = nodes,
        workflowSettings = json.optJSONObject("workflowSettings")?.let(::agentSettingsFromJson),
        productionSpec = remotionSpecFromJson(json.optJSONObject("productionSpec")),
        lastError = json.optString("lastError").takeIf { it.isNotBlank() && it != "null" },
    )
}

private fun JSONObject.optIntOrNull(key: String): Int? = if (isNull(key) || !has(key)) null else optInt(key)
private fun JSONObject.optLongOrNull(key: String): Long? = if (isNull(key) || !has(key)) null else optLong(key)
