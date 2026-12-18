package id.remotion.aistudio

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material.icons.filled.PrecisionManufacturing
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material.icons.filled.BugReport
import androidx.compose.material.icons.filled.Movie
import androidx.compose.material3.Button
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Checkbox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.ModalNavigationDrawer
import androidx.compose.material3.NavigationDrawerItem
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Switch
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.rememberDrawerState
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import id.remotion.aistudio.data.ApiDiagnostic
import id.remotion.aistudio.data.AppSettings
import id.remotion.aistudio.data.ConnectionState
import id.remotion.aistudio.data.Provider
import id.remotion.aistudio.data.ProviderConfig
import id.remotion.aistudio.data.SecureConfigStore
import id.remotion.aistudio.agents.AgentWorkspaceScreen
import id.remotion.aistudio.agents.ProductionStudioPanel
import id.remotion.aistudio.agents.RemotionSpec
import id.remotion.aistudio.network.ProviderGateway
import id.remotion.aistudio.network.ProviderRequestException
import id.remotion.aistudio.network.OpenRouterModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.time.Instant

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme(colorScheme = darkColorScheme(
                primary = androidx.compose.ui.graphics.Color(0xFF67F5D0),
                secondary = androidx.compose.ui.graphics.Color(0xFF8D9BFF),
                tertiary = androidx.compose.ui.graphics.Color(0xFFFFA878),
                background = androidx.compose.ui.graphics.Color(0xFF080B12),
                surface = androidx.compose.ui.graphics.Color(0xFF10151F),
                surfaceVariant = androidx.compose.ui.graphics.Color(0xFF1A2330),
                onPrimary = androidx.compose.ui.graphics.Color(0xFF06241D),
            )) {
                ApiManagerScreen(SecureConfigStore(applicationContext), ProviderGateway())
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun ApiManagerScreen(store: SecureConfigStore, gateway: ProviderGateway) {
    val scope = rememberCoroutineScope()
    val drawerState = rememberDrawerState(DrawerValue.Closed)
    val clipboard = LocalClipboardManager.current
    var settings by remember { mutableStateOf(AppSettings()) }
    var settingsLoaded by remember { mutableStateOf(false) }
    var selected by remember { mutableStateOf(Provider.GEMINI) }
    var keyDraft by remember { mutableStateOf("") }
    var modelDraft by remember { mutableStateOf("") }
    var baseUrlDraft by remember { mutableStateOf(Provider.GEMINI.defaultBaseUrl) }
    var customHostAcknowledged by remember { mutableStateOf(false) }
    var enabledDraft by remember { mutableStateOf(true) }
    var showKey by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var modelLoading by remember { mutableStateOf(false) }
    var modelMenuExpanded by remember { mutableStateOf(false) }
    var modelOptions by remember { mutableStateOf(emptyList<String>()) }
    var catalogModels by remember { mutableStateOf(emptyList<OpenRouterModel>()) }
    var catalogLoading by remember { mutableStateOf(false) }
    var catalogSearch by remember { mutableStateOf("") }
    var catalogFreeOnly by remember { mutableStateOf(true) }
    var showCatalog by remember { mutableStateOf(false) }
    var notice by remember { mutableStateOf<String?>(null) }
    var activeTab by remember { mutableStateOf(0) }
    var previewSpec by remember { mutableStateOf(RemotionSpec()) }
    val diagnostics = remember { mutableStateMapOf<Provider, ApiDiagnostic>() }
    val selectedConfig = settings.configs[selected]
    val openRouterKeys = if (selected == Provider.OPENROUTER) {
        (listOfNotNull(selectedConfig?.apiKey) + selectedConfig?.apiKeys.orEmpty()).map(String::trim).filter(String::isNotBlank).distinct()
    } else emptyList()

    fun loadDraft(provider: Provider, source: AppSettings = settings) {
        selected = provider
        val saved = source.configs[provider]
        keyDraft = ""
        modelDraft = saved?.modelId.orEmpty()
        customHostAcknowledged = false
        modelOptions = emptyList()
        modelMenuExpanded = false
        baseUrlDraft = saved?.baseUrl ?: provider.defaultBaseUrl
        enabledDraft = saved?.enabled ?: true
        showKey = false
        notice = null
    }

    LaunchedEffect(Unit) {
        try {
            settings = withContext(Dispatchers.IO) { store.load() }
        } catch (_: Exception) {
            notice = "Konfigurasi terenkripsi tidak dapat dibaca. Kunci rahasia tidak dimuat; periksa perangkat/backup."
        }
        settingsLoaded = true
        loadDraft(Provider.GEMINI, settings)
    }

    fun persist(updated: AppSettings, successMessage: String) {
        scope.launch {
            try {
                withContext(Dispatchers.IO) { store.save(updated) }
                settings = updated
                notice = successMessage
            } catch (_: Exception) {
                notice = "Gagal menyimpan konfigurasi terenkripsi di perangkat."
            }
        }
    }

    fun removeOpenRouterKey(index: Int) {
        val current = settings.configs[Provider.OPENROUTER] ?: return
        val keys = (listOf(current.apiKey) + current.apiKeys).distinct().toMutableList()
        if (index !in keys.indices) return
        keys.removeAt(index)
        val updatedConfigs = if (keys.isEmpty()) settings.configs - Provider.OPENROUTER else {
            settings.configs + (Provider.OPENROUTER to current.copy(apiKey = keys.first(), apiKeys = keys.drop(1)))
        }
        val nextDefault = if (keys.isEmpty() && settings.defaultProvider == Provider.OPENROUTER)
            updatedConfigs.keys.firstOrNull() else settings.defaultProvider
        persist(settings.copy(configs = updatedConfigs, defaultProvider = nextDefault), "Slot API key OpenRouter dihapus dari penyimpanan terenkripsi.")
    }

    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet {
                Column(Modifier.fillMaxWidth().padding(20.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                    Text("REMOTION", color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                    Text("AI STUDIO", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Black)
                    Text("BYOK · MULTI-AGENT", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                HorizontalDivider()
                val destinations = listOf(
                    Triple("API Providers", 0, Icons.Default.Tune),
                    Triple("AI Workspace", 2, Icons.Default.PrecisionManufacturing),
                    Triple("Preview Studio", 3, Icons.Default.Movie),
                    Triple("Diagnostics", 1, Icons.Default.BugReport),
                )
                destinations.forEach { (label, page, icon) ->
                    NavigationDrawerItem(
                        label = { Text(label) },
                        selected = activeTab == page,
                        icon = { Icon(icon, contentDescription = null) },
                        onClick = { activeTab = page; scope.launch { drawerState.close() } },
                        modifier = Modifier.padding(horizontal = 12.dp),
                    )
                }
            }
        },
    ) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text("Remotion AI Studio", fontWeight = FontWeight.Bold)
                        Text("API Manager · BYOK", style = MaterialTheme.typography.labelSmall)
                    }
                },
                navigationIcon = {
                    IconButton(onClick = { scope.launch { drawerState.open() } }) {
                        Icon(Icons.Default.Menu, contentDescription = "Buka navigasi")
                    }
                },
            )
        },
    ) { insets ->
        Column(
            modifier = Modifier.fillMaxSize().padding(insets),
        ) {
            if (!settingsLoaded) {
                Column(Modifier.fillMaxSize(), horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center) {
                    CircularProgressIndicator()
                    Spacer(Modifier.height(12.dp))
                    Text("Membuka penyimpanan aman…")
                }
            } else if (activeTab == 0) {
                Column(
                    modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Text("Pilih provider", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                    Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Provider.entries.forEach { provider ->
                            FilterChip(
                                selected = selected == provider,
                                onClick = { loadDraft(provider) },
                                label = { Text(provider.label) },
                            )
                        }
                    }
                    StatusCard(provider = selected, config = selectedConfig, diagnostic = diagnostics[selected], defaultProvider = settings.defaultProvider)
                    OutlinedTextField(
                        value = keyDraft,
                        onValueChange = { keyDraft = it },
                        modifier = Modifier.fillMaxWidth(),
                        label = { Text("API Key") },
                        placeholder = { Text(if (selectedConfig != null) "Tersimpan aman — kosongkan untuk mempertahankan" else "Tempel API key") },
                        supportingText = { Text("Kunci tersimpan terenkripsi; tidak pernah ditampilkan kembali.") },
                        visualTransformation = if (showKey) VisualTransformation.None else PasswordVisualTransformation(),
                        trailingIcon = {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                TextButton(onClick = {
                                    val value = clipboard.getText()?.text.orEmpty()
                                    if (value.isNotEmpty()) {
                                        keyDraft = value
                                        notice = "API key ditempel dari clipboard."
                                    } else notice = "Clipboard kosong."
                                }) { Text("Tempel") }
                                IconButton(onClick = { showKey = !showKey }) {
                                    Icon(if (showKey) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                        contentDescription = if (showKey) "Sembunyikan API key" else "Tampilkan API key")
                                }
                            }
                        },
                        maxLines = 2,
                    )
                    if (selected == Provider.OPENROUTER) {
                        Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
                            Column(Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text("Pool API key OpenRouter · ${openRouterKeys.size} slot", fontWeight = FontWeight.SemiBold)
                                Text("Tempel beberapa key dipisahkan koma atau baris baru. Nilai tersimpan tidak pernah ditampilkan; key dirotasi otomatis untuk request.",
                                    style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                openRouterKeys.forEachIndexed { index, _ ->
                                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                                        Text("Key slot ${index + 1}${if (index == 0) " · utama" else ""}", Modifier.weight(1f), style = MaterialTheme.typography.bodySmall)
                                        TextButton(onClick = { removeOpenRouterKey(index) }) { Text("Hapus") }
                                    }
                                }
                                OutlinedButton(
                                    enabled = keyDraft.isNotBlank() && !busy,
                                    onClick = {
                                        val incoming = keyDraft.split(Regex("[,\\n\\r\\s]+")).map(String::trim).filter(String::isNotBlank).distinct()
                                        if (incoming.isEmpty()) notice = "Isi satu atau beberapa API key OpenRouter terlebih dahulu."
                                        else {
                                            val existing = settings.configs[Provider.OPENROUTER]
                                            val model = modelDraft.trim().ifBlank { existing?.modelId.orEmpty() }
                                            if (model.isBlank()) notice = "Pilih Model ID lalu simpan provider sebelum menambah slot pool."
                                            else {
                                                val keys = ((listOfNotNull(existing?.apiKey) + existing?.apiKeys.orEmpty()) + incoming).distinct()
                                                val updatedConfig = ProviderConfig(keys.first(), model,
                                                    baseUrlDraft.trim().trimEnd('/'), enabledDraft, keys.drop(1))
                                                val updated = settings.copy(configs = settings.configs + (Provider.OPENROUTER to updatedConfig))
                                                persist(updated, "${incoming.size} key ditambahkan/diperbarui dalam pool terenkripsi.")
                                                keyDraft = ""
                                            }
                                        }
                                    },
                                    modifier = Modifier.fillMaxWidth(),
                                ) { Text("Tambah key ke pool") }
                            }
                        }
                    }
                    OutlinedTextField(
                        value = baseUrlDraft,
                        onValueChange = { baseUrlDraft = it; customHostAcknowledged = false },
                        modifier = Modifier.fillMaxWidth(),
                        label = { Text("Base URL (HTTPS)") },
                        singleLine = true,
                    )
                    if (isNonOfficialHost(selected, baseUrlDraft)) {
                        val destination = runCatching { java.net.URI(baseUrlDraft).host }.getOrNull() ?: "host tidak terbaca"
                        Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer)) {
                            Row(Modifier.fillMaxWidth().padding(8.dp), verticalAlignment = Alignment.CenterVertically) {
                                Checkbox(checked = customHostAcknowledged, onCheckedChange = { customHostAcknowledged = it })
                                Text("Base URL memakai $destination. Saya percaya endpoint ini dan mengizinkan pengiriman API key ke host tersebut.",
                                    style = MaterialTheme.typography.bodySmall)
                            }
                        }
                    }
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = modelDraft,
                            onValueChange = { modelDraft = it },
                            modifier = Modifier.weight(1f),
                            label = { Text("Model ID") },
                            placeholder = { Text("Pilih atau ketik ID model") },
                            supportingText = { Text("Model discovery hanya saran; generasi nyata tetap menjadi verifikasi.") },
                            singleLine = true,
                        )
                        Column {
                            Button(enabled = !modelLoading, onClick = {
                                val key = if (selected == Provider.OPENROUTER)
                                    keyDraft.split(Regex("[,\\n\\r\\s]+")).map(String::trim).firstOrNull(String::isNotBlank)
                                        ?: selectedConfig?.apiKey.orEmpty()
                                else keyDraft.trim().ifBlank { selectedConfig?.apiKey.orEmpty() }
                                if (isNonOfficialHost(selected, baseUrlDraft) && !customHostAcknowledged) notice = "Konfirmasikan host Base URL kustom sebelum mengirim API key."
                                else if (key.isBlank()) notice = "Isi API key atau simpan provider sebelum mencari model."
                                else {
                                    modelLoading = true
                                    modelOptions = emptyList()
                                    notice = "Mengambil daftar model provider…"
                                    scope.launch {
                                        try {
                                            val options = gateway.discoverModels(selected, key, baseUrlDraft)
                                            modelOptions = options
                                            if (options.isEmpty()) notice = "Daftar model kosong; masukkan ID model secara manual."
                                            else modelMenuExpanded = true
                                        } catch (failure: Exception) {
                                            val safeMessage = (failure.message ?: "Discovery model gagal.").replace(key, "[REDACTED]")
                                            notice = "Discovery gagal: $safeMessage"
                                        } finally {
                                            modelLoading = false
                                        }
                                    }
                                }
                            }) {
                                if (modelLoading) CircularProgressIndicator(Modifier.height(16.dp), strokeWidth = 2.dp)
                                else Text("Cari")
                            }
                            DropdownMenu(expanded = modelMenuExpanded, onDismissRequest = { modelMenuExpanded = false }) {
                                modelOptions.take(40).forEach { option ->
                                    DropdownMenuItem(text = { Text(option) }, onClick = {
                                        modelDraft = option
                                        modelMenuExpanded = false
                                    })
                                }
                            }
                            if (selected == Provider.OPENROUTER) {
                                TextButton(enabled = !catalogLoading, onClick = {
                                    catalogLoading = true
                                    showCatalog = true
                                    scope.launch {
                                        try {
                                            catalogModels = gateway.discoverOpenRouterCatalog()
                                            if (catalogModels.isEmpty()) notice = "Katalog OpenRouter tidak mengembalikan model."
                                        } catch (failure: Exception) {
                                            notice = "Katalog OpenRouter gagal dimuat: ${(failure.message ?: "kesalahan jaringan").take(180)}"
                                        } finally {
                                            catalogLoading = false
                                        }
                                    }
                                }) { Text(if (catalogLoading) "Memuat…" else "Katalog") }
                            }
                        }
                    }
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween) {
                        Column(Modifier.weight(1f)) {
                            Text("Provider aktif", fontWeight = FontWeight.Medium)
                            Text(if (enabledDraft) "Dapat dipakai oleh gateway" else "Tidak dipakai untuk request/fallback",
                                style = MaterialTheme.typography.bodySmall)
                        }
                        Switch(checked = enabledDraft, onCheckedChange = { value ->
                            enabledDraft = value
                            val existing = settings.configs[selected]
                            if (existing != null) {
                                persist(settings.copy(configs = settings.configs + (selected to existing.copy(enabled = value))),
                                    if (value) "Provider diaktifkan." else "Provider dinonaktifkan.")
                            }
                        })
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        Button(
                            onClick = {
                                val old = settings.configs[selected]
                                val enteredKeys = if (selected == Provider.OPENROUTER) keyDraft.split(Regex("[,\\n\\r\\s]+"))
                                    .map(String::trim).filter(String::isNotBlank) else emptyList()
                                val keyPool = if (selected == Provider.OPENROUTER)
                                    ((listOfNotNull(old?.apiKey) + old?.apiKeys.orEmpty()) + enteredKeys).distinct()
                                else emptyList()
                                val key = if (selected == Provider.OPENROUTER) keyPool.firstOrNull().orEmpty()
                                    else keyDraft.trim().ifBlank { old?.apiKey.orEmpty() }
                                if (isNonOfficialHost(selected, baseUrlDraft) && !customHostAcknowledged) {
                                    notice = "Konfirmasikan host Base URL kustom sebelum mengirim API key."
                                } else if (key.isBlank()) {
                                    notice = "API Key wajib diisi sebelum menguji koneksi."
                                } else if (modelDraft.trim().isBlank()) {
                                    notice = "Model ID wajib diisi."
                                } else {
                                    val candidate = ProviderConfig(key, modelDraft.trim(), baseUrlDraft.trim().trimEnd('/'), enabledDraft,
                                        if (selected == Provider.OPENROUTER) keyPool.drop(1) else emptyList())
                                    busy = true
                                    notice = "Mengirim generasi uji nyata ke ${selected.label}…"
                                    diagnostics[selected] = ApiDiagnostic(selected, candidate.modelId,
                                        ConnectionState.TESTING, null, null, null, null,
                                        "Permintaan generasi uji berjalan.", Instant.now().toString())
                                    scope.launch {
                                        val provider = selected
                                        try {
                                            val result = gateway.test(provider, candidate)
                                            diagnostics[provider] = result
                                            notice = "Koneksi berhasil melalui generasi nyata."
                                        } catch (failure: ProviderRequestException) {
                                            val safeMessage = redactSecrets(failure.message, if (selected == Provider.OPENROUTER) keyPool else listOf(key))
                                            val result = ApiDiagnostic(provider, candidate.modelId, failure.state,
                                                failure.httpStatus, failure.latencyMs, null, failure.requestId,
                                                safeMessage, Instant.now().toString())
                                            diagnostics[provider] = result
                                            notice = "${failure.state.label}: $safeMessage"
                                        } catch (failure: Exception) {
                                            val state = if (failure.message?.contains("model", ignoreCase = true) == true) ConnectionState.UNSUPPORTED_MODEL else ConnectionState.UNKNOWN_ERROR
                                            val safeMessage = redactSecrets(failure.message ?: "Permintaan uji gagal.", if (selected == Provider.OPENROUTER) keyPool else listOf(key))
                                            diagnostics[provider] = ApiDiagnostic(provider, candidate.modelId, state,
                                                null, null, null, null, safeMessage, Instant.now().toString())
                                            notice = "${state.label}: $safeMessage"
                                        } finally {
                                            busy = false
                                        }
                                    }
                                }
                            },
                            enabled = !busy,
                            modifier = Modifier.weight(1f),
                        ) {
                            if (busy) CircularProgressIndicator(Modifier.height(18.dp), strokeWidth = 2.dp)
                            else Text("Uji koneksi")
                        }
                        Button(
                            onClick = {
                                val previous = settings.configs[selected]
                                val enteredKeys = if (selected == Provider.OPENROUTER) keyDraft.split(Regex("[,\\n\\r\\s]+"))
                                    .map(String::trim).filter(String::isNotBlank) else emptyList()
                                val keyPool = if (selected == Provider.OPENROUTER)
                                    ((listOfNotNull(previous?.apiKey) + previous?.apiKeys.orEmpty()) + enteredKeys).distinct()
                                else emptyList()
                                val key = if (selected == Provider.OPENROUTER) keyPool.firstOrNull().orEmpty()
                                    else keyDraft.trim().ifBlank { previous?.apiKey.orEmpty() }
                                when {
                                    key.isBlank() -> notice = "API Key wajib diisi sebelum menyimpan."
                                    modelDraft.trim().isBlank() -> notice = "Model ID wajib diisi sebelum menyimpan."
                                    else -> {
                                        val nextConfig = ProviderConfig(key, modelDraft.trim(), baseUrlDraft.trim().trimEnd('/'), enabledDraft,
                                            if (selected == Provider.OPENROUTER) keyPool.drop(1) else emptyList())
                                        val default = settings.defaultProvider ?: selected
                                        val updated = settings.copy(configs = settings.configs + (selected to nextConfig), defaultProvider = default)
                                        persist(updated, "Konfigurasi ${selected.label} disimpan terenkripsi.")
                                        keyDraft = ""
                                    }
                                }
                            },
                            modifier = Modifier.weight(1f),
                        ) { Text("Simpan") }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        OutlinedButton(onClick = {
                            if (selectedConfig == null) notice = "Provider ini belum memiliki konfigurasi tersimpan."
                            else persist(settings.copy(defaultProvider = selected), "${selected.label} ditetapkan sebagai default.")
                        }, modifier = Modifier.weight(1f)) { Text(if (settings.defaultProvider == selected) "Default aktif" else "Jadikan default") }
                        OutlinedButton(onClick = {
                            if (selectedConfig == null) notice = "Tidak ada konfigurasi untuk dihapus."
                            else {
                                val updatedConfigs = settings.configs - selected
                                val nextDefault = if (settings.defaultProvider == selected) updatedConfigs.keys.firstOrNull() else settings.defaultProvider
                                persist(settings.copy(configs = updatedConfigs, defaultProvider = nextDefault), "Key dan konfigurasi provider dihapus dari perangkat.")
                                keyDraft = ""
                                modelDraft = ""
                                diagnostics.remove(selected)
                            }
                        }, modifier = Modifier.weight(1f)) {
                            Icon(Icons.Default.DeleteOutline, contentDescription = null)
                            Text("Hapus")
                        }
                    }
                    HorizontalDivider()
                    Text("Prioritas fallback", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                    Text("Urutan ini dipakai fallback workflow agent jika diaktifkan pada tab Agents. Kredensial invalid tidak dicoba berulang.",
                        style = MaterialTheme.typography.bodySmall)
                    Provider.entries.forEach { provider ->
                        val rank = settings.fallbackOrder.indexOf(provider) + 1
                        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                            Text("$rank. ${provider.label}", Modifier.weight(1f))
                            TextButton(enabled = rank > 1, onClick = {
                                val list = settings.fallbackOrder.toMutableList()
                                val from = list.indexOf(provider)
                                if (from > 0) {
                                    val item = list.removeAt(from)
                                    list.add(from - 1, item)
                                    persist(settings.copy(fallbackOrder = list), "Prioritas fallback diperbarui.")
                                }
                            }) { Text("Naik") }
                            TextButton(enabled = rank < Provider.entries.size, onClick = {
                                val list = settings.fallbackOrder.toMutableList()
                                val from = list.indexOf(provider)
                                if (from >= 0 && from < list.lastIndex) {
                                    val item = list.removeAt(from)
                                    list.add(from + 1, item)
                                    persist(settings.copy(fallbackOrder = list), "Prioritas fallback diperbarui.")
                                }
                            }) { Text("Turun") }
                        }
                    }
                    notice?.let { NoticeCard(it) }
                    Text("BYOK pribadi: kunci hanya tersimpan pada perangkat ini. Untuk distribusi publik, gunakan backend proxy terlindungi.",
                        style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            } else if (activeTab == 1) {
                DiagnosticsPage(settings, diagnostics, clipboard)
            } else if (activeTab == 2) {
                AgentWorkspaceScreen(settings, gateway, Modifier.fillMaxSize())
            } else {
                Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    Text("Preview Studio", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                    Text("Monitor preview dan spesifikasi produksi Remotion.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    ProductionStudioPanel(previewSpec, { previewSpec = it })
                }
            }
        }
    }
        if (showCatalog) {
            val visibleModels = catalogModels.filter { model ->
                (!catalogFreeOnly || model.free) &&
                    (catalogSearch.isBlank() || model.name.contains(catalogSearch, true) || model.id.contains(catalogSearch, true))
            }
            AlertDialog(
                onDismissRequest = { showCatalog = false },
                title = { Text("Katalog OpenRouter") },
                text = {
                    Column(Modifier.fillMaxWidth().heightIn(max = 560.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = catalogSearch,
                            onValueChange = { catalogSearch = it },
                            modifier = Modifier.fillMaxWidth(),
                            label = { Text("Cari model") },
                            singleLine = true,
                        )
                        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("Gratis saja (:free / harga 0)", style = MaterialTheme.typography.bodySmall)
                            Switch(checked = catalogFreeOnly, onCheckedChange = { catalogFreeOnly = it })
                        }
                        Text("${visibleModels.size} model · pemilihan hanya mengisi Model ID; biaya/limit ditentukan provider.",
                            style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        if (catalogLoading && catalogModels.isEmpty()) {
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center) {
                                CircularProgressIndicator(Modifier.height(24.dp), strokeWidth = 2.dp)
                            }
                        }
                        LazyColumn(Modifier.weight(1f).fillMaxWidth()) {
                            items(visibleModels, key = { it.id }) { model ->
                                TextButton(onClick = {
                                    modelDraft = model.id
                                    showCatalog = false
                                }, modifier = Modifier.fillMaxWidth()) {
                                    Column(Modifier.fillMaxWidth()) {
                                        Text(model.name, fontWeight = FontWeight.SemiBold)
                                        Text(model.id, style = MaterialTheme.typography.labelSmall)
                                        Text(buildString {
                                            append(if (model.free) "GRATIS*" else "Berbayar")
                                            model.contextLength?.let { append(" · konteks ${it / 1000}k") }
                                            if (!model.free && model.inputPricePerToken != null && model.outputPricePerToken != null) {
                                                append(" · ")
                                                append('$')
                                                append("%.3f".format(model.inputPricePerToken * 1_000_000))
                                                append(" / ")
                                                append('$')
                                                append("%.3f".format(model.outputPricePerToken * 1_000_000))
                                                append(" per 1M token masuk/keluar")
                                            }
                                        }, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    }
                                }
                                HorizontalDivider()
                            }
                        }
                    }
                },
                confirmButton = { TextButton(onClick = { showCatalog = false }) { Text("Selesai") } },
            )
        }
    }
}

private fun isNonOfficialHost(provider: Provider, baseUrl: String): Boolean {
    val expected = runCatching { java.net.URI(provider.defaultBaseUrl).host }.getOrNull()
    val host = runCatching { java.net.URI(baseUrl).host?.lowercase() }.getOrNull()
    return host != expected
}

private fun redactSecrets(message: String, secrets: Iterable<String>): String =
    secrets.filter(String::isNotBlank).distinct().fold(message) { safe, secret -> safe.replace(secret, "[REDACTED]") }

@Composable
private fun StatusCard(provider: Provider, config: ProviderConfig?, diagnostic: ApiDiagnostic?, defaultProvider: Provider?) {
    val state = diagnostic?.state ?: if (config == null) ConnectionState.NOT_CONFIGURED else ConnectionState.NOT_CONFIGURED
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.secondaryContainer)) {
        Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text("${diagnostic?.provider?.label ?: "Provider"} · ${state.label}", fontWeight = FontWeight.Bold)
            Text("Model: ${config?.modelId?.ifBlank { "belum diisi" } ?: "belum dikonfigurasi"}", style = MaterialTheme.typography.bodySmall)
            if (config != null) Text("${if (provider == Provider.OPENROUTER) "${(listOf(config.apiKey) + config.apiKeys).distinct().size} key tersimpan" else "Key tersimpan"} · ${if (config.enabled) "aktif" else "nonaktif"}${if (defaultProvider == provider) " · default" else ""}", style = MaterialTheme.typography.bodySmall)
            diagnostic?.let {
                Text(it.message, style = MaterialTheme.typography.bodySmall)
                Text(buildString {
                    append("HTTP ${it.httpStatus ?: "—"}")
                    it.latencyMs?.let { ms -> append(" · ${ms}ms") }
                    it.usage?.let { usage -> append(" · token ${usage.display()}") }
                    it.requestId?.let { id -> append(" · ID $id") }
                }, style = MaterialTheme.typography.labelSmall)
            }
        }
    }
}

@Composable
private fun NoticeCard(message: String) {
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.tertiaryContainer)) {
        Text(message, Modifier.fillMaxWidth().padding(12.dp), style = MaterialTheme.typography.bodyMedium)
    }
}

@Composable
private fun DiagnosticsPage(
    settings: AppSettings,
    diagnostics: Map<Provider, ApiDiagnostic>,
    clipboard: androidx.compose.ui.platform.ClipboardManager,
) {
    val report = remember(settings, diagnostics) {
        buildString {
            appendLine("Remotion AI Studio — laporan diagnosa")
            appendLine("Tidak menyertakan API key maupun isi prompt.")
            Provider.entries.forEach { provider ->
                val config = settings.configs[provider]
                val result = diagnostics[provider]
                appendLine("${provider.label}: ${result?.state?.label ?: if (config == null) "Belum dikonfigurasi" else "Belum diuji"}")
                if (config != null) appendLine("  Model: ${config.modelId}; enabled=${config.enabled}; base=${config.baseUrl}")
                result?.let {
                    appendLine("  HTTP=${it.httpStatus ?: "—"}; latency=${it.latencyMs?.let { ms -> "${ms}ms" } ?: "—"}; requestId=${it.requestId ?: "—"}")
                    appendLine("  Usage=${it.usage?.display() ?: "—"}; message=${it.message}")
                }
            }
            appendLine("Default: ${settings.defaultProvider?.label ?: "belum ditetapkan"}")
            appendLine("Fallback: ${settings.fallbackOrder.joinToString(" → ") { it.label }}")
        }
    }
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("Status provider", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
        Text("Diagnosa lokal meredaksi rahasia dan tidak menyimpan isi percakapan.", style = MaterialTheme.typography.bodySmall)
        Provider.entries.forEach { provider ->
            val config = settings.configs[provider]
            val diagnostic = diagnostics[provider]
            Card {
                Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                    Text(provider.label, fontWeight = FontWeight.Bold)
                    Text("Model: ${config?.modelId ?: "—"}", style = MaterialTheme.typography.bodySmall)
                    Text("Status: ${diagnostic?.state?.label ?: if (config == null) "Belum dikonfigurasi" else "Belum diuji"}", style = MaterialTheme.typography.bodySmall)
                    if (diagnostic != null) {
                        Text("HTTP ${diagnostic.httpStatus ?: "—"} · ${diagnostic.latencyMs?.let { "${it} ms" } ?: "waktu tidak tersedia"}", style = MaterialTheme.typography.bodySmall)
                        Text("Token: ${diagnostic.usage?.display() ?: "tidak dilaporkan"}", style = MaterialTheme.typography.bodySmall)
                        Text("Request ID: ${diagnostic.requestId ?: "—"}", style = MaterialTheme.typography.bodySmall)
                        Text(diagnostic.message, style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
        }
        OutlinedButton(onClick = { clipboard.setText(AnnotatedString(report)) }, modifier = Modifier.fillMaxWidth()) {
            Icon(Icons.Default.ContentCopy, contentDescription = null)
            Text(" Salin laporan diagnosa (tanpa key)")
        }
        Text("Kunci provider tidak pernah ditampilkan atau disalin ke laporan.", style = MaterialTheme.typography.bodySmall)
    }
}
