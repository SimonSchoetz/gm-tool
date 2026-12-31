// The macOS half of scripts/webview-probe.ts, which checks the arguments, runs this file and reads its answer: one JSON line on standard output. Usage is in that file's header.
import WebKit

struct Request: Decodable {
  let script: String
  let url: String?
  let page: String?
  let files: String?
  let width: Double
  let height: Double
  let volume: Double
  let timeoutSeconds: Double
}

let request = try! JSONDecoder().decode(Request.self, from: Data(CommandLine.arguments[1].utf8))
var log: [String] = []

func finish(value: String? = nil, error: String? = nil) -> Never {
  let answer: [String: Any] = ["value": value ?? NSNull(), "error": error ?? NSNull(), "log": log]
  print(String(data: try! JSONSerialization.data(withJSONObject: answer), encoding: .utf8)!)
  exit(0)
}

let mimeTypes = [
  "html": "text/html", "js": "text/javascript", "css": "text/css", "json": "application/json",
  "wav": "audio/x-wav", "mp3": "audio/mpeg", "m4a": "audio/m4a", "aac": "audio/aac", "flac": "audio/x-flac", "ogg": "audio/ogg",
]
// As Tauri's asset protocol does, an answer to a range holds at most this much.
let maxRangeBytes = 1000 * 1024

// `tauri://localhost/<path>` serves the page and the files beside it, `asset://localhost/<path>` the audio files.
final class FileServer: NSObject, WKURLSchemeHandler {
  func webView(_ webView: WKWebView, start task: any WKURLSchemeTask) {
    let url = task.request.url!
    var headers = ["Access-Control-Allow-Origin": "*", "Accept-Ranges": "bytes"]
    func answer(_ status: Int, _ body: Data) {
      headers["Content-Length"] = String(body.count)
      task.didReceive(HTTPURLResponse(url: url, statusCode: status, httpVersion: "HTTP/1.1", headerFields: headers)!)
      task.didReceive(body)
      task.didFinish()
    }
    guard let (data, type) = content(of: url) else { return answer(404, Data()) }
    headers["Content-Type"] = type
    guard let range = task.request.value(forHTTPHeaderField: "Range"), range.hasPrefix("bytes=") else { return answer(200, data) }
    let bounds = range.dropFirst("bytes=".count).split(separator: "-", omittingEmptySubsequences: false).map { Int($0) }
    let last = data.count - 1
    // `bytes=-n` asks for the last n bytes.
    let start = bounds[0] ?? max(0, data.count - (bounds.last! ?? 0))
    let requestedEnd = bounds[0] == nil ? last : (bounds.last! ?? last)
    let end = min(requestedEnd, last, start + maxRangeBytes - 1)
    guard start <= end else {
      headers["Content-Range"] = "bytes */\(data.count)"
      return answer(416, Data())
    }
    headers["Content-Range"] = "bytes \(start)-\(end)/\(data.count)"
    answer(206, data.subdata(in: start..<(end + 1)))
  }

  func webView(_ webView: WKWebView, stop task: any WKURLSchemeTask) {}

  private func content(of url: URL) -> (Data, String)? {
    if url.scheme == "tauri", url.path == "/" {
      guard let page = request.page else { return (Data("<!doctype html><title>probe</title>".utf8), "text/html") }
      return FileManager.default.contents(atPath: page).map { ($0, "text/html") }
    }
    let pageFolder = request.page.map { URL(fileURLWithPath: $0).deletingLastPathComponent().path }
    guard let folder = url.scheme == "tauri" ? pageFolder : request.files,
      let data = FileManager.default.contents(atPath: folder + url.path)
    else { return nil }
    return (data, mimeTypes[url.pathExtension.lowercased()] ?? "application/octet-stream")
  }
}

final class LogReceiver: NSObject, WKScriptMessageHandler {
  func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
    log.append("\(message.body)")
  }
}

final class LoadFailures: NSObject, WKNavigationDelegate {
  func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { runScript() }
  func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: any Error) {
    finish(error: "The page did not load: \(error.localizedDescription)")
  }
  func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: any Error) {
    finish(error: "The page did not load: \(error.localizedDescription)")
  }
  func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { finish(error: "The page's process ended") }
}

final class MouseReceiver: NSObject, WKScriptMessageHandlerWithReply {
  func userContentController(
    _ controller: WKUserContentController, didReceive message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void
  ) {
    guard let body = message.body as? [String: Any], let type = body["type"] as? String, let x = body["x"] as? Double,
      let y = body["y"] as? Double
    else { return replyHandler(nil, "probe.mouse takes a type, an x and a y") }
    let types: [String: NSEvent.EventType] = ["move": .mouseMoved, "down": .leftMouseDown, "drag": .leftMouseDragged, "up": .leftMouseUp]
    guard let eventType = types[type] else { return replyHandler(nil, "probe.mouse takes move, down, drag or up, not \(type)") }
    let isPressed = type == "down" || type == "drag"
    let event = NSEvent.mouseEvent(
      with: eventType, location: NSPoint(x: x, y: request.height - y), modifierFlags: [],
      timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: window.windowNumber, context: nil, eventNumber: 0,
      clickCount: type == "move" ? 0 : 1, pressure: isPressed ? 1 : 0)!
    switch eventType {
    case .leftMouseDown: webView.mouseDown(with: event)
    case .leftMouseDragged: webView.mouseDragged(with: event)
    case .leftMouseUp: webView.mouseUp(with: event)
    // An off-screen window gets no hover from `mouseMoved(with:)`.
    default: webView.perform(NSSelectorFromString("_simulateMouseMove:"), with: event)
    }
    replyHandler(true, nil)
  }
}

final class KeyWindow: NSWindow {
  override var canBecomeKey: Bool { true }
  override var isKeyWindow: Bool { true }
}

// The page reads the volume it set, while the element plays at that volume times `request.volume`.
let prelude = """
  {
    const post = (value) => window.webkit.messageHandlers.probeLog.postMessage(JSON.stringify(value) ?? 'null');
    const volume = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'volume');
    const play = HTMLMediaElement.prototype.play;
    const requested = new WeakMap();
    const requestedOf = (element) => requested.get(element) ?? 1;
    const media = [];
    const scale = (element) => volume.set.call(element, requestedOf(element) * \(request.volume));
    const register = (element) => {
      if (media.includes(element)) return;
      media.push(element);
      scale(element);
    };
    // An element outside the document that starts by `autoplay` calls no `play()` and sends no event to the document, so it is scaled when it is made.
    const watch = (element) => {
      if (!(element instanceof HTMLMediaElement)) return element;
      scale(element);
      element.addEventListener('play', () => register(element));
      return element;
    };
    window.Audio = new Proxy(window.Audio, { construct: (...args) => watch(Reflect.construct(...args)) });
    const createElement = Document.prototype.createElement;
    Document.prototype.createElement = function (...args) { return watch(createElement.apply(this, args)); };
    Object.defineProperty(HTMLMediaElement.prototype, 'volume', {
      ...volume,
      get() { return requestedOf(this); },
      set(value) {
        // The browser's own setter throws for a value out of range.
        const isInRange = value >= 0 && value <= 1;
        volume.set.call(this, isInRange ? value * \(request.volume) : value);
        requested.set(this, Number(value));
      },
    });
    HTMLMediaElement.prototype.play = function () { register(this); return play.call(this); };
    document.addEventListener('play', (event) => register(event.target), true);
    window.addEventListener('error', (event) => post({ pageError: event.message }));
    window.addEventListener('unhandledrejection', (event) => post({ pageError: String(event.reason) }));
    window.probe = {
      log: post,
      media,
      mouse: (type, x, y) => window.webkit.messageHandlers.probeMouse.postMessage({ type, x, y }),
      wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    };
  }
  """

let app = NSApplication.shared
app.setActivationPolicy(.accessory)

let configuration = WKWebViewConfiguration()
// The setting Tauri's web view library (wry) gives the app's view, so `play()` needs no click.
configuration.mediaTypesRequiringUserActionForPlayback = []
let fileServer = FileServer()
configuration.setURLSchemeHandler(fileServer, forURLScheme: "tauri")
configuration.setURLSchemeHandler(fileServer, forURLScheme: "asset")
configuration.userContentController.add(LogReceiver(), name: "probeLog")
configuration.userContentController.addScriptMessageHandler(MouseReceiver(), contentWorld: .page, name: "probeMouse")
configuration.userContentController.addUserScript(
  WKUserScript(source: prelude, injectionTime: .atDocumentStart, forMainFrameOnly: true))

let size = NSSize(width: request.width, height: request.height)
let webView = WKWebView(frame: NSRect(origin: .zero, size: size), configuration: configuration)
let window = KeyWindow(
  contentRect: NSRect(origin: NSPoint(x: -20000, y: -20000), size: size), styleMask: [.borderless], backing: .buffered, defer: false)
window.contentView = webView
window.acceptsMouseMovedEvents = true
window.orderBack(nil)
window.makeFirstResponder(webView)

var hasStarted = false
func runScript() {
  // A script that navigates finishes a second load.
  if hasStarted { return }
  hasStarted = true
  let body = "const value = await (async () => {\n\(request.script)\n})(); return JSON.stringify(value) ?? 'null';"
  webView.callAsyncJavaScript(body, arguments: [:], in: nil, in: .page) { result in
    switch result {
    case .success(let value): finish(value: value as? String)
    case .failure(let error):
      let message = (error as NSError).userInfo["WKJavaScriptExceptionMessage"] as? String
      let reason = message ?? error.localizedDescription
      // WebKit's whole answer when the page reloads or navigates while the script runs.
      let isPageGone = reason.contains("no longer reachable")
      finish(error: isPageGone ? "The page reloaded or was left while the script ran" : "The script failed: \(reason)")
    }
  }
}

let loadFailures = LoadFailures()
webView.navigationDelegate = loadFailures
webView.load(URLRequest(url: URL(string: request.url ?? "tauri://localhost/")!))
DispatchQueue.main.asyncAfter(deadline: .now() + request.timeoutSeconds) {
  finish(error: "The script did not finish within \(request.timeoutSeconds) s")
}
app.run()
