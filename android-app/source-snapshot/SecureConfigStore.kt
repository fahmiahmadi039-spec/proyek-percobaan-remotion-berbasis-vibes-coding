package id.remotion.aistudio.data

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import org.json.JSONObject
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/** Encrypted-at-rest BYOK storage. The AES key is non-exportable from Android Keystore. */
class SecureConfigStore(context: Context) {
    private val preferences = context.applicationContext
        .getSharedPreferences("secure_provider_blob", Context.MODE_PRIVATE)
    private val alias = "remotion.provider.config.aes.v1"

    @Synchronized
    fun load(): AppSettings {
        val stored = preferences.getString(BLOB, null) ?: return AppSettings()
        val parts = stored.split(DELIMITER, limit = 2)
        require(parts.size == 2) { "Data konfigurasi terenkripsi tidak valid." }
        val iv = Base64.decode(parts[0], Base64.NO_WRAP)
        val ciphertext = Base64.decode(parts[1], Base64.NO_WRAP)
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.DECRYPT_MODE, getOrCreateKey(), GCMParameterSpec(128, iv))
        val plaintext = cipher.doFinal(ciphertext).toString(Charsets.UTF_8)
        return appSettingsFromJson(JSONObject(plaintext))
    }

    @Synchronized
    fun save(settings: AppSettings) {
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.ENCRYPT_MODE, getOrCreateKey())
        val ciphertext = cipher.doFinal(settings.toJson().toString().toByteArray(Charsets.UTF_8))
        val value = Base64.encodeToString(cipher.iv, Base64.NO_WRAP) + DELIMITER +
            Base64.encodeToString(ciphertext, Base64.NO_WRAP)
        check(preferences.edit().putString(BLOB, value).commit()) {
            "Penyimpanan konfigurasi terenkripsi gagal."
        }
    }

    @Synchronized
    fun deleteAll() {
        preferences.edit().remove(BLOB).commit()
        val keyStore = KeyStore.getInstance(KEYSTORE).apply { load(null) }
        if (keyStore.containsAlias(alias)) keyStore.deleteEntry(alias)
    }

    private fun getOrCreateKey(): SecretKey {
        val keyStore = KeyStore.getInstance(KEYSTORE).apply { load(null) }
        (keyStore.getKey(alias, null) as? SecretKey)?.let { return it }
        val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, KEYSTORE)
        generator.init(KeyGenParameterSpec.Builder(
            alias,
            KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT,
        ).setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setRandomizedEncryptionRequired(true)
            .build())
        return generator.generateKey()
    }

    private companion object {
        const val BLOB = "encrypted_config_v1"
        const val DELIMITER = "."
        const val KEYSTORE = "AndroidKeyStore"
        const val TRANSFORMATION = "AES/GCM/NoPadding"
    }
}
