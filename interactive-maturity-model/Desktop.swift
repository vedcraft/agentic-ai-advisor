import Cocoa
import WebKit

final class Desktop: NSObject, NSApplicationDelegate {
    private var window: NSWindow?

    func applicationDidFinishLaunching(_ notification: Notification) {
        let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1080, height: 850),
                              styleMask: [.titled, .closable, .miniaturizable, .resizable],
                              backing: .buffered, defer: false)
        window.title = "Capability Maturity Assessment (Current State)"
        window.minSize = NSSize(width: 380, height: 500)
        window.isReleasedWhenClosed = false
        let view = WKWebView(frame: window.contentLayoutRect)
        window.contentView = view
        guard let url = Bundle.main.url(forResource: "index", withExtension: "html") else {
            fatalError("Missing assessment resources")
        }
        view.loadFileURL(url, allowingReadAccessTo: url)
        self.window = window
        window.center()
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
}

let app = NSApplication.shared
let desktop = Desktop()
app.delegate = desktop
app.setActivationPolicy(.regular)
app.run()
