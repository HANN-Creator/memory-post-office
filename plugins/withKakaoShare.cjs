const { AndroidConfig, withAndroidManifest, withProjectBuildGradle } = require('@expo/config-plugins');

const kakaoMaven = "maven { url 'https://devrepo.kakao.com/nexus/content/groups/public/' }";

module.exports = function withKakaoShare(config, { nativeAppKey } = {}) {
  config = withProjectBuildGradle(config, result => {
    if (!result.modResults.contents.includes(kakaoMaven)) {
      const repositories = /(allprojects\s*\{\s*repositories\s*\{)/;
      if (!repositories.test(result.modResults.contents)) throw new Error('Cannot find Android project repositories for Kakao sharing.');
      result.modResults.contents = result.modResults.contents.replace(repositories, `$1\n    ${kakaoMaven}`);
    }
    return result;
  });
  return withAndroidManifest(config, result => {
    if (!nativeAppKey) return result;
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(result.modResults);
    const activity = application.activity?.find(item => item.$?.['android:name']?.endsWith('.MainActivity'));
    if (!activity) throw new Error('Cannot find the Android main activity for Kakao sharing.');
    const scheme = `kakao${nativeAppKey}`;
    activity['intent-filter'] ??= [];
    const categories = [
      { $: { 'android:name': 'android.intent.category.DEFAULT' } },
      { $: { 'android:name': 'android.intent.category.BROWSABLE' } },
    ];
    if (!activity['intent-filter'].some(filter => filter.data?.some(data => data.$?.['android:scheme'] === scheme && data.$?.['android:host'] === 'kakaolink'))) {
      activity['intent-filter'].push({
        action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
        category: categories,
        data: [{ $: { 'android:scheme': scheme, 'android:host': 'kakaolink' } }],
      });
    }
    application.activity ??= [];
    const oauthActivity = application.activity.find(item => item.$?.['android:name'] === 'com.kakao.sdk.auth.AuthCodeHandlerActivity');
    const oauth = oauthActivity ?? { $: { 'android:name': 'com.kakao.sdk.auth.AuthCodeHandlerActivity', 'android:exported': 'true' } };
    oauth.$['android:exported'] = 'true';
    oauth['intent-filter'] ??= [];
    if (!oauth['intent-filter'].some(filter => filter.data?.some(data => data.$?.['android:scheme'] === scheme && data.$?.['android:host'] === 'oauth'))) {
      oauth['intent-filter'].push({
        action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
        category: categories,
        data: [{ $: { 'android:scheme': scheme, 'android:host': 'oauth' } }],
      });
    }
    if (!oauthActivity) application.activity.push(oauth);
    return result;
  });
};
