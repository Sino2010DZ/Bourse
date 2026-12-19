// Tradevantage pour Mac
// ---------------------
// Une fenêtre sans fond, dont l'arrière-plan est le verre natif de macOS
// (NSGlassEffectView sur macOS 26 Tahoe, NSVisualEffectView avant). Le site
// Tradevantage est affiché par-dessus, avec un fond transparent : votre vrai
// fond d'écran est visible à travers toute l'application.

import AppKit
import WebKit

private let defaultURL = "http://localhost:5173/"
private let urlKey = "siteURL"

/// Bande invisible en haut de la fenêtre : permet de la déplacer à la souris.
@MainActor
final class DragStrip: NSView {
    override var mouseDownCanMoveWindow: Bool { true }
    override func mouseDown(with event: NSEvent) { window?.performDrag(with: event) }
    override func mouseUp(with event: NSEvent) {
        if event.clickCount == 2 { window?.zoom(nil) }
    }
}

@MainActor
final class AppDelegate: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate {
    private var window: NSWindow!
    private var webView: WKWebView!

    private var siteURL: URL {
        let stored = UserDefaults.standard.string(forKey: urlKey) ?? defaultURL
        var components = URLComponents(string: stored) ?? URLComponents(string: defaultURL)!
        var items = components.queryItems ?? []
        if !items.contains(where: { $0.name == "shell" }) { items.append(URLQueryItem(name: "shell", value: "mac")) }
        components.queryItems = items
        return components.url!
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        buildMenu()

        window = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 1440, height: 900),
            styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView],
            backing: .buffered, defer: false)
        window.title = "Tradevantage"
        window.titlebarAppearsTransparent = true
        window.titleVisibility = .hidden
        window.isOpaque = false
        window.backgroundColor = .clear
        window.minSize = NSSize(width: 900, height: 600)
        _ = window.setFrameAutosaveName("TradevantageMain")
        if window.frame.origin == .zero { window.center() }

        // 1. Le verre natif, en fond de toute la fenêtre.
        let glass = makeGlassBackground()
        window.contentView = glass

        // 2. Le site, sans fond, par-dessus le verre.
        let config = WKWebViewConfiguration()
        config.applicationNameForUserAgent = "TradevantageMac/1.0"
        config.websiteDataStore = .default()
        webView = WKWebView(frame: .zero, configuration: config)
        webView.setValue(false, forKey: "drawsBackground")
        webView.underPageBackgroundColor = .clear
        webView.allowsBackForwardNavigationGestures = true
        webView.allowsMagnification = true
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.translatesAutoresizingMaskIntoConstraints = false

        // 3. Une bande invisible de 34 px en haut pour déplacer la fenêtre.
        let drag = DragStrip()
        drag.translatesAutoresizingMaskIntoConstraints = false

        let host = glassContentView(glass)
        host.addSubview(webView)
        host.addSubview(drag)
        NSLayoutConstraint.activate([
            webView.leadingAnchor.constraint(equalTo: host.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: host.trailingAnchor),
            webView.topAnchor.constraint(equalTo: host.topAnchor),
            webView.bottomAnchor.constraint(equalTo: host.bottomAnchor),
            drag.leadingAnchor.constraint(equalTo: host.leadingAnchor, constant: 80),
            drag.trailingAnchor.constraint(equalTo: host.trailingAnchor),
            drag.topAnchor.constraint(equalTo: host.topAnchor),
            drag.heightAnchor.constraint(equalToConstant: 12),
        ])

        webView.load(URLRequest(url: siteURL))
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    /// Verre natif : NSGlassEffectView (Liquid Glass) si disponible, sinon NSVisualEffectView.
    private func makeGlassBackground() -> NSView {
        #if compiler(>=6.2)
        if #available(macOS 26.0, *) {
            let glass = NSGlassEffectView()
            glass.contentView = NSView()
            return glass
        }
        #endif
        let effect = NSVisualEffectView()
        effect.material = .underWindowBackground
        effect.blendingMode = .behindWindow
        effect.state = .active
        return effect
    }

    private func glassContentView(_ glass: NSView) -> NSView {
        #if compiler(>=6.2)
        if #available(macOS 26.0, *), let g = glass as? NSGlassEffectView, let content = g.contentView { return content }
        #endif
        return glass
    }

    // Les liens externes (TradingView, actualités…) s'ouvrent dans le navigateur.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if let url = action.request.url, action.targetFrame?.isMainFrame != false,
           let host = url.host, host != siteURL.host, action.navigationType == .linkActivated {
            NSWorkspace.shared.open(url)
            decisionHandler(.cancel)
            return
        }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url { NSWorkspace.shared.open(url) }
        return nil
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { showLoadError(error) }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { showLoadError(error) }

    private func showLoadError(_ error: Error) {
        let alert = NSAlert()
        alert.messageText = "Impossible d’ouvrir Tradevantage"
        alert.informativeText = "Adresse : \(siteURL.absoluteString)\n\n\(error.localizedDescription)\n\nEn local, lancez d’abord le site (Demarrer-Mac.command), ou changez l’adresse."
        alert.addButton(withTitle: "Changer l’adresse…")
        alert.addButton(withTitle: "Réessayer")
        alert.addButton(withTitle: "Fermer")
        switch alert.runModal() {
        case .alertFirstButtonReturn: changeURL(nil)
        case .alertSecondButtonReturn: webView.load(URLRequest(url: siteURL))
        default: break
        }
    }

    @objc func changeURL(_ sender: Any?) {
        let alert = NSAlert()
        alert.messageText = "Adresse du site Tradevantage"
        alert.informativeText = "Par exemple https://votre-site.pages.dev ou http://localhost:5173"
        let field = NSTextField(frame: NSRect(x: 0, y: 0, width: 340, height: 24))
        field.stringValue = UserDefaults.standard.string(forKey: urlKey) ?? defaultURL
        alert.accessoryView = field
        alert.addButton(withTitle: "Ouvrir")
        alert.addButton(withTitle: "Annuler")
        guard alert.runModal() == .alertFirstButtonReturn else { return }
        let value = field.stringValue.trimmingCharacters(in: .whitespaces)
        guard let url = URL(string: value), url.scheme?.hasPrefix("http") == true else { return }
        UserDefaults.standard.set(url.absoluteString, forKey: urlKey)
        webView.load(URLRequest(url: siteURL))
    }

    @objc func reload(_ sender: Any?) { webView.reload() }

    private func buildMenu() {
        let main = NSMenu()
        let appItem = NSMenuItem()
        let appMenu = NSMenu()
        appMenu.addItem(withTitle: "À propos de Tradevantage", action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
        appMenu.addItem(.separator())
        appMenu.addItem(withTitle: "Adresse du site…", action: #selector(changeURL(_:)), keyEquivalent: ",")
        appMenu.addItem(.separator())
        appMenu.addItem(withTitle: "Masquer Tradevantage", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        appMenu.addItem(withTitle: "Quitter Tradevantage", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        appItem.submenu = appMenu
        main.addItem(appItem)

        let editItem = NSMenuItem()
        let edit = NSMenu(title: "Édition")
        edit.addItem(withTitle: "Annuler", action: Selector(("undo:")), keyEquivalent: "z")
        edit.addItem(withTitle: "Couper", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
        edit.addItem(withTitle: "Copier", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
        edit.addItem(withTitle: "Coller", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
        edit.addItem(withTitle: "Tout sélectionner", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
        editItem.submenu = edit
        main.addItem(editItem)

        let viewItem = NSMenuItem()
        let view = NSMenu(title: "Présentation")
        view.addItem(withTitle: "Recharger", action: #selector(reload(_:)), keyEquivalent: "r")
        view.addItem(withTitle: "Plein écran", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f")
        viewItem.submenu = view
        main.addItem(viewItem)

        let windowItem = NSMenuItem()
        let windowMenu = NSMenu(title: "Fenêtre")
        windowMenu.addItem(withTitle: "Réduire", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        windowMenu.addItem(withTitle: "Fermer", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        windowItem.submenu = windowMenu
        main.addItem(windowItem)
        NSApp.mainMenu = main
        NSApp.windowsMenu = windowMenu
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
