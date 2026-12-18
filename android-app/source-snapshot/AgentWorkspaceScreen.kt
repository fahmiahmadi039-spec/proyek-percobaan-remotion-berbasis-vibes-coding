package id.remotion.aistudio.agents

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import id.remotion.aistudio.data.AppSettings
import id.remotion.aistudio.data.Provider
import id.remotion.aistudio.network.ProviderGateway
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.time.Instant

@Composable
fun AgentWorkspaceScreen(
    appSettings: AppSettings,
    gateway: ProviderGateway,
    modifier: Modifier = Modifier,
) {
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val settingsStore = remember(context) { AgentSettingsStore(context) }
    val workflowStore = remember(context) { WorkflowStore(context) }
    val tasks = remember { mutableStateListOf<WorkflowTask>() }
    var agentSettings by remember { mutableStateOf(AgentSettings()) }
    var loaded by remember { mutableStateOf(false) }
    var showSettings by remember { mutableStateOf(false) }
    var showProduction by remember { mutableStateOf(false) }
    var productionSpec by remember { mutableStateOf(RemotionSpec()) }
    var selectedTemplate by remember { mutableStateOf(WorkflowTemplate.REMOTION_VIDEO) }
    var title by remember { mutableStateOf("") }
    var brief by remember { mutableStateOf("") }
    var activeJob by remember { mutableStateOf<Job?>(null) }
    var runningTaskId by remember { mutableStateOf<String?>(null) }
    var note by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(Unit) {
        try {
            val pair = withContext(Dispatchers.IO) { settingsStore.load() to workflowStore.loadAll() }
            agentSettings = pair.first
            tasks.clear()
            tasks.addAll(pair.second)
        } catch (_: Exception) {
            note = "Task terenkripsi tidak dapat dibuka (misalnya setelah restore ke perangkat lain). Hasil lama tetap tidak diekspos."
        }
        loaded = true
    }

    fun saveAgentSettings(updated: AgentSettings) {
        agentSettings = updated
        scope.launch {
            runCatching { settingsStore.save(updated) }
                .onFailure { note = "Pengaturan agent gagal disimpan di perangkat." }
        }
    }

    fun saveTask(updated: WorkflowTask) {
        val index = tasks.indexOfFirst { it.id == updated.id }
        if (index >= 0) tasks[index] = updated else tasks.add(0, updated)
    }

    fun runWorkflow(task: WorkflowTask) {
        if (activeJob?.isActive == true) return
        val runSettings = task.workflowSettings ?: agentSettings
        val runTask = if (task.state == WorkflowState.COMPLETED) task.copy(
            id = java.util.UUID.randomUUID().toString(), createdAt = Instant.now().toString(),
            updatedAt = Instant.now().toString(), state = WorkflowState.DRAFT, lastError = null,
            nodes = task.nodes.mapValues { (role, _) -> AgentNode(role) },
        ) else task
        runningTaskId = runTask.id
        note = "Workflow berjalan. Tiap keluaran agent disimpan sebagai checkpoint terenkripsi."
        activeJob = scope.launch {
            try {
                if (runTask.id != task.id) {
                    withContext(Dispatchers.IO) { workflowStore.saveAll(listOf(runTask) + tasks) }
                    saveTask(runTask)
                }
                AgentOrchestrator(gateway, workflowStore).run(
                    runTask, runSettings, appSettings,
                    onUpdate = { update -> saveTask(update) },
                )
                note = "Task ${task.title} diperbarui."
            } catch (failure: Exception) {
                note = failure.message ?: "Workflow gagal dijalankan."
            } finally {
                runningTaskId = null
                activeJob = null
            }
        }
    }

    if (!loaded) {
        Column(modifier.fillMaxSize(), horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center) {
            CircularProgressIndicator()
            Spacer(Modifier.height(12.dp))
            Text("Memuat workflow aman…")
        }
        return
    }

    Column(modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
            Text("Agent workspace", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                Text("Rancang task · atur model · jalankan dengan checkpoint", style = MaterialTheme.typography.bodySmall)
            }
            TextButton(onClick = { showProduction = !showProduction; showSettings = false }) { Text(if (showProduction) "Tutup preview" else "Preview") }
            TextButton(onClick = { showSettings = !showSettings; showProduction = false }) { Text(if (showSettings) "Tutup" else "Workflow") }
        }

        if (showProduction) {
            ProductionStudioPanel(productionSpec, { productionSpec = it }, compact = true)
            OutlinedButton(onClick = { showProduction = false }, modifier = Modifier.fillMaxWidth()) { Text("Selesai · kembali ke task") }
        } else if (showSettings) {
            WorkflowSettingsCard(agentSettings, appSettings, ::saveAgentSettings)
        } else {
            Text("Template tugas", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
            Column(verticalArrangement = Arrangement.spacedBy(7.dp)) {
                WorkflowTemplate.entries.forEach { template ->
                    val selected = template == selectedTemplate
                    Card(
                        onClick = {
                            selectedTemplate = template
                            title = template.title
                            brief = template.presetPrompt
                            saveAgentSettings(agentSettings.copy(enabledRoles = template.enabledAgents))
                        },
                        colors = CardDefaults.cardColors(containerColor = if (selected) MaterialTheme.colorScheme.secondaryContainer else MaterialTheme.colorScheme.surfaceVariant),
                    ) {
                        Column(Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                            Text(template.title, fontWeight = FontWeight.SemiBold)
                            Text(template.description, style = MaterialTheme.typography.bodySmall)
                        }
                    }
                }
            }
            OutlinedTextField(title, { title = it }, Modifier.fillMaxWidth(), label = { Text("Nama task") }, singleLine = true)
            OutlinedTextField(brief, { brief = it }, Modifier.fillMaxWidth(), label = { Text("Brief / instruksi") }, minLines = 4, maxLines = 8)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                Button(enabled = title.isNotBlank() && brief.isNotBlank() && activeJob?.isActive != true, onClick = {
                    val now = Instant.now().toString()
                    val task = WorkflowTask(title = title.trim(), brief = brief.trim(), createdAt = now,
                        state = WorkflowState.DRAFT,
                        nodes = agentSettings.enabledRoles.associateWith { role -> AgentNode(role) },
                        workflowSettings = agentSettings,
                        productionSpec = productionSpec)
                    scope.launch {
                        runCatching { withContext(Dispatchers.IO) { workflowStore.saveAll(listOf(task) + tasks) } }
                            .onSuccess { saveTask(task); note = "Task tersimpan terenkripsi. Periksa konfigurasi agent lalu pilih Mulai." }
                            .onFailure { note = "Task tidak dapat disimpan." }
                    }
                }) { Text("Buat task") }
                if (activeJob?.isActive == true) OutlinedButton(onClick = {
                    val id = runningTaskId
                    activeJob?.cancel()
                    note = "Menghentikan workflow dan menyimpan output parsial…"
                    id?.let { target -> tasks.find { it.id == target }?.let(::saveTask) }
                }) { Text("Jeda task") }
            }
        }

        note?.let { Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.tertiaryContainer)) {
            Text(it, Modifier.fillMaxWidth().padding(12.dp), style = MaterialTheme.typography.bodySmall)
        } }

        HorizontalDivider()
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Text("Tugas", Modifier.weight(1f), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
            Text("${tasks.size} tersimpan", style = MaterialTheme.typography.labelSmall)
        }
        if (tasks.isEmpty()) Text("Belum ada task. Pilih template, tulis brief, lalu buat task.", style = MaterialTheme.typography.bodySmall)
        tasks.forEach { task ->
            TaskCard(task = task, running = task.id == runningTaskId, anyRunning = activeJob?.isActive == true,
                onRun = { runWorkflow(task) },
                onDelete = {
                    scope.launch {
                        val updated = tasks.filterNot { it.id == task.id }
                        runCatching { withContext(Dispatchers.IO) { workflowStore.saveAll(updated) } }
                            .onSuccess { tasks.removeAll { it.id == task.id } }
                    }
                })
        }
    }
}

@Composable
private fun WorkflowSettingsCard(
    settings: AgentSettings,
    appSettings: AppSettings,
    onChange: (AgentSettings) -> Unit,
) {
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text("Orkestrasi", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
        Text("Dependency graph mengatur urutan otomatis. Agent yang diperlukan oleh role terpilih ikut dijalankan.", style = MaterialTheme.typography.bodySmall)
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text("Maksimum agent bersamaan: ${settings.effectiveConcurrency}")
                Text("Rentang 1–4 · mode memori rendah memaksa satu agent", style = MaterialTheme.typography.labelSmall)
            }
        }
        Slider(value = settings.maxConcurrentAgents.toFloat(), onValueChange = {
            onChange(settings.copy(maxConcurrentAgents = it.toInt().coerceIn(1, 4)))
        }, valueRange = 1f..4f, steps = 2, enabled = !settings.lowMemoryMode)
        SettingSwitch("Mode memori rendah", "Batasi concurrency ke satu agent.", settings.lowMemoryMode) {
            onChange(settings.copy(lowMemoryMode = it))
        }
        SettingSwitch("Streaming respons", "Tampilkan teks bertahap saat agent bekerja.", settings.streamingEnabled) {
            onChange(settings.copy(streamingEnabled = it))
        }
        SettingSwitch("Fallback provider", "Coba provider BYOK lain saat jaringan/server bermasalah; key invalid tidak dicoba ulang.", settings.fallbackEnabled) {
            onChange(settings.copy(fallbackEnabled = it))
        }
        Text("Role agent & model", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
        AgentRole.entries.forEach { role ->
            AgentAssignmentRow(role, settings, appSettings, onChange)
        }
    }
}

@Composable
private fun AgentAssignmentRow(
    role: AgentRole,
    settings: AgentSettings,
    appSettings: AppSettings,
    onChange: (AgentSettings) -> Unit,
) {
    val enabled = role in settings.enabledRoles
    var expanded by remember { mutableStateOf(false) }
    val assignment = settings.assignments[role] ?: AgentAssignment()
    val selectedProvider = assignment.provider
    val initialModel = assignment.modelId.ifBlank {
        selectedProvider?.let { appSettings.configs[it]?.modelId }.orEmpty()
    }
    var modelDraft by remember(role, selectedProvider, assignment.modelId) { mutableStateOf(initialModel) }
    var providerMenu by remember { mutableStateOf(false) }
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
        Column(Modifier.fillMaxWidth().padding(10.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Checkbox(checked = enabled, onCheckedChange = { checked ->
                    val next = if (checked) settings.enabledRoles + role else settings.enabledRoles - role
                    onChange(settings.copy(enabledRoles = next))
                })
                Column(Modifier.weight(1f)) {
                    Text(role.title, fontWeight = FontWeight.Medium)
                    Text(role.purpose, style = MaterialTheme.typography.labelSmall)
                }
                TextButton(onClick = { expanded = !expanded }) { Text(if (expanded) "Tutup" else "Atur") }
            }
            if (role.dependencies.isNotEmpty()) {
                Text("Memerlukan: ${role.dependencies.joinToString { it.title }}", Modifier.padding(start = 12.dp), style = MaterialTheme.typography.labelSmall)
            }
            if (expanded) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("Provider", Modifier.weight(1f), style = MaterialTheme.typography.bodySmall)
                    Column {
                        OutlinedButton(onClick = { providerMenu = true }) {
                            Text(selectedProvider?.label ?: "Default provider")
                        }
                        DropdownMenu(expanded = providerMenu, onDismissRequest = { providerMenu = false }) {
                            DropdownMenuItem(text = { Text("Gunakan default") }, onClick = {
                                providerMenu = false
                                modelDraft = ""
                                onChange(settings.copy(assignments = settings.assignments + (role to AgentAssignment())))
                            })
                            Provider.entries.forEach { provider ->
                                DropdownMenuItem(text = { Text(provider.label + if (appSettings.configs[provider]?.enabled == true) " · tersedia" else " · belum siap") }, onClick = {
                                    providerMenu = false
                                    val model = appSettings.configs[provider]?.modelId.orEmpty()
                                    modelDraft = model
                                    onChange(settings.copy(assignments = settings.assignments + (role to AgentAssignment(provider, model))))
                                })
                            }
                        }
                    }
                }
                OutlinedTextField(
                    value = modelDraft,
                    onValueChange = { modelDraft = it },
                    modifier = Modifier.fillMaxWidth(),
                    label = { Text("Model ID khusus (opsional)") },
                    placeholder = { Text("Kosong = model default provider") },
                    singleLine = true,
                )
                TextButton(onClick = {
                    onChange(settings.copy(assignments = settings.assignments + (role to assignment.copy(modelId = modelDraft.trim()))))
                }) { Text("Simpan assignment") }
            }
        }
    }
}

@Composable
private fun SettingSwitch(title: String, description: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit) {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Text(title, fontWeight = FontWeight.Medium)
            Text(description, style = MaterialTheme.typography.labelSmall)
        }
        Switch(checked, onCheckedChange)
    }
}

@Composable
private fun TaskCard(task: WorkflowTask, running: Boolean, anyRunning: Boolean, onRun: () -> Unit, onDelete: () -> Unit) {
    var expanded by remember { mutableStateOf(false) }
    val allNodes = task.nodes.values.toList()
    val completed = allNodes.count { it.state == AgentNodeState.COMPLETED }
    Card {
        Column(Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(7.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(task.title, fontWeight = FontWeight.SemiBold)
                    Text("${task.state.name.lowercase()} · $completed/${allNodes.size} agent selesai", style = MaterialTheme.typography.labelSmall)
                    Text("${task.productionSpec.destination.label} · ${task.productionSpec.width}×${task.productionSpec.height} · ${task.productionSpec.fps} fps · ${task.productionSpec.durationSeconds}s", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                }
                if (running) CircularProgressIndicator()
            }
            if (allNodes.isNotEmpty()) LinearProgressIndicator(progress = { completed.toFloat() / allNodes.size.coerceAtLeast(1) }, Modifier.fillMaxWidth())
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Button(enabled = !anyRunning, onClick = onRun) {
                    Text(if (task.state == WorkflowState.DRAFT) "Mulai" else if (task.state == WorkflowState.COMPLETED) "Jalankan ulang" else "Lanjutkan")
                }
                OutlinedButton(onClick = { expanded = !expanded }) { Text(if (expanded) "Sembunyikan" else "Detail") }
                TextButton(enabled = !anyRunning, onClick = onDelete) { Text("Hapus") }
            }
            if (!task.lastError.isNullOrBlank()) Text(task.lastError!!, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
            if (expanded) {
                Text(task.brief, style = MaterialTheme.typography.bodySmall)
                allNodes.sortedBy { AgentRole.entries.indexOf(it.role) }.forEach { node ->
                    HorizontalDivider()
                    Text("${node.role.title} · ${node.state.name.lowercase()}", fontWeight = FontWeight.Medium, style = MaterialTheme.typography.bodySmall)
                    if (node.provider != null) Text("${node.provider.label} / ${node.modelId}", style = MaterialTheme.typography.labelSmall)
                    if (node.output.isNotBlank()) Text(node.output.take(3000), style = MaterialTheme.typography.bodySmall)
                    if (!node.error.isNullOrBlank()) Text(node.error!!, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                }
            }
        }
    }
}
