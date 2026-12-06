package com.hanncreator.kakaoauthtab

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import androidx.activity.ComponentActivity
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.contract.ActivityResultContracts
import androidx.browser.auth.AuthTabIntent
import androidx.browser.customtabs.CustomTabsClient
import expo.modules.kotlin.Promise
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.UUID

class KakaoAuthTabModule : Module() {
  private var launcher: ActivityResultLauncher<Intent>? = null
  private var pending: Promise? = null

  override fun definition() = ModuleDefinition {
    Name("KakaoAuthTab")

    AsyncFunction("open") { url: String, promise: Promise ->
      val activity = appContext.currentActivity as? ComponentActivity
      if (activity == null || activity.isFinishing || activity.isDestroyed) {
        promise.resolve(mapOf("type" to "unavailable"))
        return@AsyncFunction
      }
      val browser = CustomTabsClient.getPackageName(activity, null)
      if (browser == null || !CustomTabsClient.isAuthTabSupported(activity, browser)) {
        promise.resolve(mapOf("type" to "unavailable"))
        return@AsyncFunction
      }
      if (pending != null) {
        promise.reject("KAKAO_AUTH_TAB_BUSY", "Kakao login is already open.", null)
        return@AsyncFunction
      }

      val loginUrl = Uri.parse(url)
      if (loginUrl.scheme != "https" || loginUrl.host != "kauth.kakao.com") {
        promise.reject("KAKAO_AUTH_TAB_URL", "Invalid Kakao authorization URL.", null)
        return@AsyncFunction
      }
      pending = promise
      try {
        val resultLauncher = activity.activityResultRegistry.register(
          "kakao-auth-${UUID.randomUUID()}",
          ActivityResultContracts.StartActivityForResult()
        ) { result ->
          val callback = result.data?.dataString
          when {
            result.resultCode == AuthTabIntent.RESULT_OK && callback != null ->
              complete(mapOf("type" to "success", "url" to callback))
            result.resultCode == AuthTabIntent.RESULT_CANCELED -> complete(mapOf("type" to "cancel"))
            else -> complete(mapOf("type" to "error"))
          }
        }
        launcher = resultLauncher
        val tab = AuthTabIntent.Builder().build()
        tab.intent.setPackage(browser)
        tab.launch(resultLauncher, loginUrl, "memorypostoffice")
      } catch (_: ActivityNotFoundException) {
        complete(mapOf("type" to "unavailable"))
      } catch (_: RuntimeException) {
        complete(mapOf("type" to "unavailable"))
      }
    }.runOnQueue(Queues.MAIN)

    OnActivityDestroys {
      complete(mapOf("type" to "cancel"))
    }
  }

  private fun complete(result: Map<String, String>) {
    launcher?.unregister()
    launcher = null
    val promise = pending
    pending = null
    promise?.resolve(result)
  }
}
