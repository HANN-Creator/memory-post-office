const { AndroidConfig, withAndroidManifest, withDangerousMod } = require('@expo/config-plugins');
const fs = require('node:fs/promises');
const path = require('node:path');

function networkSecurityXml({ apiUrl, allowLocalHttp = false } = {}) {
  let host;
  if (apiUrl) {
    const url = new URL(apiUrl);
    if (url.username || url.password || url.search || url.hash || !['http:', 'https:'].includes(url.protocol)) {
      throw new Error('Use an HTTP(S) API URL without credentials, query, or fragment.');
    }
    if (url.protocol === 'http:') {
      const ip = url.hostname.split('.').map(Number);
      const privateIp = /^\d+\.\d+\.\d+\.\d+$/.test(url.hostname) && ip.every(n => n >= 0 && n <= 255)
        && (ip[0] === 10 || ip[0] === 127 || (ip[0] === 172 && ip[1] >= 16 && ip[1] <= 31) || (ip[0] === 192 && ip[1] === 168));
      if (!allowLocalHttp || !privateIp) throw new Error('HTTP builds require ALLOW_LOCAL_API_HTTP=true and a private IPv4 API host. Use HTTPS for deployment.');
      host = url.hostname;
    }
  }
  return `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
  <base-config cleartextTrafficPermitted="false" />
${host ? `  <domain-config cleartextTrafficPermitted="true">
    <domain includeSubdomains="false">${host}</domain>
  </domain-config>\n` : ''}</network-security-config>
`;
}

module.exports = function withApiNetworkSecurity(config, options) {
  config = withAndroidManifest(config, result => {
    AndroidConfig.Manifest.getMainApplicationOrThrow(result.modResults).$['android:networkSecurityConfig'] = '@xml/memorypost_api_network_security';
    return result;
  });
  return withDangerousMod(config, ['android', async result => {
    // Expo also loads config plugins for web. Validate the URL when Android
    // actually writes its network policy, not while starting the web server.
    const xml = networkSecurityXml(options);
    const dir = path.join(result.modRequest.platformProjectRoot, 'app/src/main/res/xml');
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, 'memorypost_api_network_security.xml'), xml);
    return result;
  }]);
};
module.exports.networkSecurityXml = networkSecurityXml;
