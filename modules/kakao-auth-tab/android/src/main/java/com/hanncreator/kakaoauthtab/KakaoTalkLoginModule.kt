package com.hanncreator.kakaoauthtab

import com.kakao.sdk.common.KakaoSdk
import com.kakao.sdk.common.model.ClientError
import com.kakao.sdk.common.model.ClientErrorCause
import com.kakao.sdk.user.UserApiClient
import expo.modules.kotlin.Promise
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class KakaoTalkLoginModule : Module() {
  private var pending: Promise? = null

  override fun definition() = ModuleDefinition {
    Name("KakaoTalkLogin")

    AsyncFunction("login") { appKey: String, promise: Promise ->
      val activity = appContext.currentActivity
      if (activity == null || activity.isFinishing || activity.isDestroyed) {
        promise.resolve(mapOf("type" to "unavailable"))
        return@AsyncFunction
      }
      if (appKey.isBlank()) {
        promise.reject("KAKAO_LOGIN_KEY_MISSING", "The Kakao native app key is missing.", null)
        return@AsyncFunction
      }
      if (pending != null) {
        promise.reject("KAKAO_LOGIN_BUSY", "Kakao login is already open.", null)
        return@AsyncFunction
      }
      try {
        KakaoSdk.init(activity.applicationContext, appKey)
        if (!UserApiClient.instance.isKakaoTalkLoginAvailable(activity)) {
          promise.resolve(mapOf("type" to "unavailable"))
          return@AsyncFunction
        }
        pending = promise
        UserApiClient.instance.loginWithKakaoTalk(activity) { token, error ->
          when {
            error is ClientError && error.reason == ClientErrorCause.Cancelled -> complete(mapOf("type" to "cancel"))
            error != null || token == null -> complete(mapOf("type" to "error"))
            else -> complete(mapOf("type" to "success", "accessToken" to token.accessToken))
          }
        }
      } catch (_: Exception) {
        if (pending == null) promise.resolve(mapOf("type" to "error"))
        else complete(mapOf("type" to "error"))
      }
    }.runOnQueue(Queues.MAIN)

    OnActivityDestroys {
      complete(mapOf("type" to "cancel"))
    }
  }

  private fun complete(result: Map<String, String>) {
    val promise = pending
    pending = null
    promise?.resolve(result)
  }
}
