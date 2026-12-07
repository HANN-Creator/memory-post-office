package com.hanncreator.kakaoauthtab

import android.util.Base64
import com.kakao.sdk.common.KakaoSdk
import com.kakao.sdk.share.ShareClient
import com.kakao.sdk.template.model.Content
import com.kakao.sdk.template.model.FeedTemplate
import com.kakao.sdk.template.model.Link
import expo.modules.kotlin.Promise
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.util.UUID

class KakaoActivityShareModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("KakaoActivityShare")

    AsyncFunction("share") { appKey: String, jpeg: String, title: String, description: String, promise: Promise ->
      val activity = appContext.currentActivity
      if (activity == null || activity.isFinishing || activity.isDestroyed) {
        promise.reject("KAKAO_SHARE_UNAVAILABLE", "Sharing is not available right now.", null)
        return@AsyncFunction
      }
      if (appKey.isBlank()) {
        promise.reject("KAKAO_SHARE_KEY_MISSING", "The Kakao native app key is missing.", null)
        return@AsyncFunction
      }
      try {
        KakaoSdk.init(activity.applicationContext, appKey)
        if (!ShareClient.instance.isKakaoTalkSharingAvailable(activity)) {
          promise.reject("KAKAO_TALK_MISSING", "KakaoTalk is not installed.", null)
          return@AsyncFunction
        }
        val bytes = Base64.decode(jpeg, Base64.DEFAULT)
        if (bytes.isEmpty() || bytes.size > 5_000_000) {
          promise.reject("KAKAO_SHARE_IMAGE_SIZE", "The image must be under 5 MB.", null)
          return@AsyncFunction
        }
        val file = File(activity.cacheDir, "noechun-share-${UUID.randomUUID()}.jpg")
        file.writeBytes(bytes)
        ShareClient.instance.uploadImage(file) { uploaded, uploadError ->
          file.delete()
          if (uploadError != null || uploaded == null) {
            promise.reject("KAKAO_SHARE_UPLOAD", "Could not upload the activity image.", uploadError)
            return@uploadImage
          }
          val template = FeedTemplate(content = Content(
            title = title,
            description = description,
            imageUrl = uploaded.infos.original.url,
            link = Link(androidExecutionParams = mapOf("screen" to "home")),
          ))
          ShareClient.instance.shareDefault(activity, template) { result, shareError ->
            if (shareError != null || result == null) {
              promise.reject("KAKAO_SHARE_FAILED", "Could not open KakaoTalk sharing.", shareError)
              return@shareDefault
            }
            activity.runOnUiThread {
              try {
                activity.startActivity(result.intent)
                promise.resolve(true)
              } catch (error: Exception) {
                promise.reject("KAKAO_SHARE_OPEN", "Could not open KakaoTalk.", error)
              }
            }
          }
        }
      } catch (error: Exception) {
        promise.reject("KAKAO_SHARE_FAILED", "Could not prepare KakaoTalk sharing.", error)
      }
    }.runOnQueue(Queues.MAIN)
  }
}
