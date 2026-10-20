const test = require('node:test');
const assert = require('node:assert/strict');
const { networkSecurityXml } = require('../plugins/withApiNetworkSecurity.cjs');

test('deployment and unset API configurations keep cleartext disabled', () => {
  for (const options of [{}, { apiUrl: 'https://api.example.com' }, { apiUrl: 'https://api.example.com', allowLocalHttp: true }]) {
    const xml = networkSecurityXml(options);
    assert.match(xml, /base-config cleartextTrafficPermitted="false"/);
    assert.doesNotMatch(xml, /cleartextTrafficPermitted="true"/);
  }
});

test('local test builds permit only the selected private host', () => {
  for (const host of ['10.0.2.2', '172.16.62.203', '172.31.255.1', '192.168.1.10', '127.0.0.1']) {
    const xml = networkSecurityXml({ apiUrl: `http://${host}:8080`, allowLocalHttp: true });
    assert.match(xml, /base-config cleartextTrafficPermitted="false"/);
    assert.ok(xml.includes(`<domain includeSubdomains="false">${host}</domain>`));
    assert.equal((xml.match(/<domain /g) || []).length, 1);
  }
});

test('public cleartext, missing opt-in, and credential-bearing endpoints fail the build', () => {
  assert.throws(() => networkSecurityXml({ apiUrl: 'http://192.168.1.10:8080' }));
  for (const apiUrl of ['http://8.8.8.8', 'http://172.32.0.1', 'http://api.example.com', 'http://192.168.1.10.attacker.example', 'ftp://192.168.1.10', 'https://name:secret@api.example.com', 'https://api.example.com?key=secret', 'https://api.example.com#secret']) {
    assert.throws(() => networkSecurityXml({ apiUrl, allowLocalHttp: true }));
  }
});
