/* AI 단톡방 PWA 서비스 워커
 *  · 앱 껍데기(HTML·매니페스트·아이콘)만 오프라인 캐시에 둔다.
 *  · 집 PC 브리지(다른 출처)로 가는 API 요청(POST/GET /ask, /result, /health …)과
 *    제미나이 무료 API 백업(https://generativelanguage.googleapis.com) 요청은
 *    브라우저가 네트워크로 직접 보내게 그대로 통과시킨다(캐시 금지·가로채지 않음).
 *  · v2: 제미나이 무료 API 백업 모드가 들어간 새 index.html 을 폰에 바로 반영하려고 캐시 이름을 올림.
 *  · v6: UI/UX 개편(기본 전체 응답·⏹ 정지·다시 보내기·아래로 버튼·ntfy 자동 재연결) 반영.
 *  · v7: 기본 응답을 '자동(피클·담당)'으로 — 피클이 기본으로 받고 질문 영역별 담당자(뮤즈·제미나이)만 배정,
 *         전원 응답은 '전체' 칩 또는 @전체 멘션으로.
 *  · v8: 집 PC 웹 탭 개별 응답 실패 시에도 저장된 제미나이 무료 API 백업으로 자동 폴백.
 */
var CACHE = "ai-team-pwa-v8";
var SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(SHELL).catch(function () { /* 일부 실패해도 설치는 계속 */ });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  // GET 이 아니거나 다른 출처(집 PC 브리지 API 등)면 손대지 않는다 → 네트워크 직행
  if (req.method !== "GET" || url.origin !== self.location.origin) return;

  // 화면 이동(HTML)은 네트워크 우선 — 새 버전이 있으면 바로 받는다. 오프라인이면 캐시
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put("./index.html", copy); });
        }
        return res;
      }).catch(function () {
        return caches.match("./index.html").then(function (hit) {
          return hit || caches.match("./");
        });
      })
    );
    return;
  }

  // 아이콘·매니페스트 같은 정적 파일은 캐시 우선(뒤에서 조용히 새로 받아 둠)
  event.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
