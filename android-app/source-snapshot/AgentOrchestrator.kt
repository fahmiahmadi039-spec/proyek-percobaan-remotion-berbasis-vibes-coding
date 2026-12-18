package id.remotion.aistudio.agents

import id.remotion.aistudio.data.AppSettings
import id.remotion.aistudio.data.ConnectionState
import id.remotion.aistudio.data.Provider
import id.remotion.aistudio.data.ProviderConfig
import id.remotion.aistudio.network.GenerationEvent
import id.remotion.aistudio.network.ProviderGateway
import id.remotion.aistudio.network.ProviderRequestException
import id.remotion.aistudio.network.generateFlow
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit
import kotlinx.coroutines.flow.collect
import kotlinx.coroutines.withContext
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.NonCancellable
import java.time.Instant

class AgentOrchestrator(
    private val gateway: ProviderGateway,
    private val workflowStore: WorkflowStore,
) {
    private val saveMutex = Mutex()

    suspend fun run(
        initial: WorkflowTask,
        agentSettings: AgentSettings,
        appSettings: AppSettings,
        onUpdate: suspend (WorkflowTask) -> Unit,
    ): WorkflowTask {
        val enabled = agentSettings.enabledRoles
        require(enabled.isNotEmpty()) { "Aktifkan minimal satu agent." }
        require(initial.title.isNotBlank() && initial.brief.isNotBlank()) { "Judul dan brief task wajib diisi." }
        val closure = dependencyClosure(enabled)
        closure.forEach { role ->
            val assigned = agentSettings.assignments[role]
            val provider = assigned?.provider ?: appSettings.defaultProvider
                ?: error("Pilih provider default atau atur provider untuk agent ${role.title}.")
            val config = appSettings.configs[provider]
                ?: error("${role.title}: konfigurasi ${provider.label} belum tersedia.")
            require(config.enabled) { "${role.title}: ${provider.label} sedang dinonaktifkan." }
            val model = assigned?.modelId?.takeIf { it.isNotBlank() } ?: config.modelId
            require(model.isNotBlank()) { "${role.title}: tetapkan model ID untuk ${provider.label}." }
        }

        val semaphore = Semaphore(agentSettings.effectiveConcurrency)
        val nodes = initial.nodes.mapValues { (_, node) ->
            if (node.state in setOf(AgentNodeState.FAILED, AgentNodeState.INTERRUPTED, AgentNodeState.RUNNING))
                node.copy(state = AgentNodeState.PENDING, error = null)
            else node
        }.toMutableMap()
        closure.forEach { role -> nodes.putIfAbsent(role, AgentNode(role)) }
        var current = initial.copy(nodes = nodes, state = WorkflowState.RUNNING, lastError = null, updatedAt = Instant.now().toString())
        val lastSavedLengths = mutableMapOf<AgentRole, Int>()
        val lastSavedTimes = mutableMapOf<AgentRole, Long>()
        save(current)
        onUpdate(current)

        try {
            while (true) {
                val pending = closure.filter { nodes[it]?.state != AgentNodeState.COMPLETED }
                if (pending.isEmpty()) break
                val failed = pending.firstOrNull { nodes[it]?.state == AgentNodeState.FAILED }
                if (failed != null) {
                    current = persist(current, nodes, WorkflowState.FAILED, nodes[failed]?.error ?: "Agent gagal.", onUpdate)
                    return current
                }
                val ready = pending.filter { role ->
                    role.dependencies.filter { it in closure }.all { nodes[it]?.state == AgentNodeState.COMPLETED }
                }.take(agentSettings.effectiveConcurrency)
                if (ready.isEmpty()) {
                    current = persist(current, nodes, WorkflowState.FAILED, "Dependensi agent buntu atau tidak valid.", onUpdate)
                    return current
                }

                coroutineScope {
                    ready.map { role -> async {
                        semaphore.withPermit {
                            executeNode(role, current, nodes.toMap(), agentSettings, appSettings) { partial ->
                                synchronized(nodes) { nodes[role] = partial }
                                val copy = current.copy(nodes = synchronized(nodes) { nodes.toMap() }, updatedAt = Instant.now().toString())
                                val now = System.nanoTime()
                                val shouldPersist = partial.state != AgentNodeState.RUNNING ||
                                    partial.output.length - (lastSavedLengths[role] ?: 0) >= 512 ||
                                    now - (lastSavedTimes[role] ?: 0L) >= 1_000_000_000L
                                if (shouldPersist) {
                                    lastSavedLengths[role] = partial.output.length
                                    lastSavedTimes[role] = now
                                    save(copy)
                                }
                                onUpdate(copy)
                            }.also { node -> synchronized(nodes) { nodes[role] = node } }
                        }
                    } }.awaitAll()
                }
                current = current.copy(nodes = synchronized(nodes) { nodes.toMap() }, updatedAt = Instant.now().toString())
                save(current)
            }
            current = persist(current, nodes, WorkflowState.COMPLETED, null, onUpdate)
            return current
        } catch (cancelled: CancellationException) {
            nodes.replaceAll { _, node -> if (node.state == AgentNodeState.RUNNING) node.copy(state = AgentNodeState.INTERRUPTED, checkpointAt = Instant.now().toString()) else node }
            return withContext(NonCancellable) {
                persist(current, nodes, WorkflowState.INTERRUPTED, "Task dihentikan; output parsial tersimpan dan dapat dilanjutkan.", onUpdate)
            }
        } catch (failure: Exception) {
            val safeMessage = failure.message ?: "Workflow tidak dapat dilanjutkan."
            return persist(current, nodes, WorkflowState.FAILED, safeMessage, onUpdate)
        }
    }

    private suspend fun executeNode(
        role: AgentRole,
        task: WorkflowTask,
        previousNodes: Map<AgentRole, AgentNode>,
        agentSettings: AgentSettings,
        appSettings: AppSettings,
        checkpoint: suspend (AgentNode) -> Unit,
    ): AgentNode {
        val assignment = agentSettings.assignments[role]
        val provider = assignment?.provider ?: appSettings.defaultProvider
            ?: throw IllegalStateException("Provider ${role.title} belum ditentukan.")
        val primaryConfig = appSettings.configs[provider]
            ?: throw IllegalStateException("Provider ${provider.label} belum dikonfigurasi.")
        val primaryModel = assignment?.modelId?.takeIf { it.isNotBlank() } ?: primaryConfig.modelId
        val baseNode = AgentNode(role, AgentNodeState.RUNNING, output = "", provider = provider,
            modelId = primaryModel, checkpointAt = Instant.now().toString())
        var recoveredOutput = task.nodes[role]?.takeIf { it.state in setOf(AgentNodeState.INTERRUPTED, AgentNodeState.RUNNING, AgentNodeState.FAILED) }
            ?.output.orEmpty()
        checkpoint(baseNode.copy(output = recoveredOutput))

        val context = role.dependencies.mapNotNull { dependency ->
            previousNodes[dependency]?.takeIf { it.state == AgentNodeState.COMPLETED }?.let {
                "### ${dependency.title}\n${it.output.take(MAX_CONTEXT_CHARS)}"
            }
        }.joinToString("\n\n")
        val userInput = buildString {
            appendLine("Project: ${task.title}")
            appendLine("Brief asli:\n${task.brief.take(MAX_CONTEXT_CHARS)}")
            appendLine("Spesifikasi output Remotion: tujuan ${task.productionSpec.destination.label}; ${task.productionSpec.width}x${task.productionSpec.height} px (${task.productionSpec.aspectLabel}); ${task.productionSpec.fps} fps; durasi ${task.productionSpec.durationSeconds} detik; total ${task.productionSpec.totalFrames} frame. Gunakan width, height, fps, dan durationInFrames ini secara konsisten.")
            if (context.isNotBlank()) appendLine("Keluaran agent dependensi:\n$context")
            if (recoveredOutput.isNotBlank()) appendLine("Output parsial tersimpan dari percobaan sebelumnya:\n$recoveredOutput\nLanjutkan dari sini tanpa mengulang bagian yang sudah selesai.")
            appendLine("\nKerjakan peran Anda dan hasilkan output konkret, ringkas, dapat diteruskan ke agent berikutnya. Jangan mengklaim inspeksi atau fakta yang tidak tersedia.")
        }

        val providersToTry = buildList {
            add(provider to primaryConfig.copy(modelId = primaryModel))
            if (agentSettings.fallbackEnabled) {
                appSettings.fallbackOrder.filter { it != provider }.forEach { fallback ->
                    val config = appSettings.configs[fallback]?.takeIf { it.enabled } ?: return@forEach
                    val model = agentSettings.assignments[role]?.takeIf { it.provider == fallback }?.modelId
                        ?.takeIf { it.isNotBlank() } ?: config.modelId
                    if (model.isNotBlank()) add(fallback to config.copy(modelId = model))
                }
            }
        }.distinctBy { it.first }

        var lastError: ProviderRequestException? = null
        var lastProvider = provider
        var lastModel = primaryModel
        for ((candidateProvider, config) in providersToTry) {
            lastProvider = candidateProvider
            lastModel = config.modelId
            val output = StringBuilder(recoveredOutput)
            var checkpointSize = output.length
            var finalUsage = null as id.remotion.aistudio.data.TokenUsage?
            var requestId: String? = null
            var http: Int? = null
            var latency: Long? = null
            try {
                gateway.generateFlow(candidateProvider, config, "You are ${role.title}. ${role.purpose} Follow the project brief, respect upstream dependency outputs, and return only useful work for the next stage.", userInput, agentSettings.streamingEnabled)
                    .collect { event ->
                        when (event) {
                            is GenerationEvent.Delta -> {
                                output.append(event.text)
                                checkpointSize = output.length
                                val partial = baseNode.copy(state = AgentNodeState.RUNNING,
                                    output = output.toString(), provider = candidateProvider, modelId = config.modelId,
                                    checkpointAt = Instant.now().toString())
                                checkpoint(partial)
                            }
                            is GenerationEvent.Completed -> {
                                finalUsage = event.usage
                                requestId = event.requestId
                                http = event.httpStatus
                                latency = event.latencyMs
                            }
                            is GenerationEvent.Failed -> throw event.error
                        }
                    }
                if (output.isNotBlank()) {
                    return baseNode.copy(state = AgentNodeState.COMPLETED, output = output.toString(),
                        provider = candidateProvider, modelId = config.modelId, usage = finalUsage,
                        requestId = requestId, httpStatus = http, latencyMs = latency, error = null,
                        checkpointAt = Instant.now().toString())
                }
                throw IllegalStateException("${role.title}: provider tidak mengembalikan teks.")
            } catch (cancelled: CancellationException) {
                throw cancelled
            } catch (failure: ProviderRequestException) {
                lastError = failure
                val partial = output.toString()
                recoveredOutput = partial
                checkpoint(baseNode.copy(state = AgentNodeState.INTERRUPTED,
                    output = partial, provider = candidateProvider, modelId = config.modelId,
                    error = failure.message, checkpointAt = Instant.now().toString()))
                // Never rotate away from invalid credentials or a user-selected unsupported model.
                // If text arrived before a stream failure, preserve it and resume from the next run.
                // A fallback request here would duplicate work and overwrite the useful checkpoint.
                if (failure.state == ConnectionState.INVALID_KEY || partial.isNotBlank()) break
            } catch (failure: Exception) {
                return baseNode.copy(state = AgentNodeState.FAILED, output = output.toString(),
                    error = failure.message ?: "${role.title} gagal.", checkpointAt = Instant.now().toString())
            }
        }
        val error = lastError
        return baseNode.copy(state = AgentNodeState.FAILED, output = recoveredOutput,
            provider = lastProvider, modelId = lastModel,
            error = error?.message ?: "Tidak ada provider fallback yang dapat digunakan.",
            httpStatus = error?.httpStatus, latencyMs = error?.latencyMs, requestId = error?.requestId,
            checkpointAt = Instant.now().toString())
    }

    private suspend fun persist(
        current: WorkflowTask,
        nodes: Map<AgentRole, AgentNode>,
        state: WorkflowState,
        error: String?,
        onUpdate: suspend (WorkflowTask) -> Unit,
    ): WorkflowTask {
        val updated = current.copy(nodes = synchronized(nodes) { nodes.toMap() }, state = state,
            lastError = error, updatedAt = Instant.now().toString())
        save(updated)
        onUpdate(updated)
        return updated
    }

    private suspend fun save(task: WorkflowTask) = withContext(Dispatchers.IO) {
        saveMutex.withLock { workflowStore.saveAll(upsert(workflowStore.loadAll(), task)) }
    }

    private fun dependencyClosure(enabled: Set<AgentRole>): Set<AgentRole> {
        val result = linkedSetOf<AgentRole>()
        fun include(role: AgentRole) {
            if (role in result) return
            role.dependencies.forEach(::include)
            result.add(role)
        }
        enabled.forEach(::include)
        return result
    }

    private fun upsert(tasks: List<WorkflowTask>, updated: WorkflowTask): List<WorkflowTask> =
        (tasks.filterNot { it.id == updated.id } + updated).sortedByDescending { it.updatedAt }

    private companion object { const val MAX_CONTEXT_CHARS = 12000 }
}
