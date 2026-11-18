import AppKit
import SwiftUI

// Floating approval HUD for `aac listen`. Watches the listener pane and presses
// the same keys you would. aac is untouched; if this dies, the pane still works.

let session = ProcessInfo.processInfo.environment["AAC_SESSION"] ?? "aac"
let pollInterval: TimeInterval = 1.0

let tmux: String = ["/opt/homebrew/bin/tmux", "/usr/local/bin/tmux", "/usr/bin/tmux"]
    .first { FileManager.default.isExecutableFile(atPath: $0) } ?? "tmux"

struct Pending: Equatable {
    var query: String
    var found: String?
}

func run(_ args: [String]) -> String {
    let p = Process()
    p.executableURL = URL(fileURLWithPath: "/usr/bin/env")
    p.arguments = args
    let pipe = Pipe()
    p.standardOutput = pipe
    p.standardError = FileHandle.nullDevice
    do { try p.run() } catch { return "" }
    let data = pipe.fileHandleForReading.readDataToEndOfFile()
    p.waitUntilExit()
    return String(data: data, encoding: .utf8) ?? ""
}

func log(_ msg: String) {
    let line = "\(Date()) \(msg)\n"
    let path = "/tmp/aac-island.log"
    if let h = FileHandle(forWritingAtPath: path) {
        h.seekToEndOfFile()
        h.write(line.data(using: .utf8)!)
        h.closeFile()
    } else {
        try? line.write(toFile: path, atomically: true, encoding: .utf8)
    }
}

func currentPending() -> Pending? {
    let text = run([tmux, "capture-pane", "-p", "-t", session])
    let tail = text.split(separator: "\n", omittingEmptySubsequences: false).suffix(14)
        .joined(separator: "\n")
    let ns = tail as NSString
    let full = NSRange(location: 0, length: ns.length)

    guard let qre = try? NSRegularExpression(pattern: #"Send credential for .* to [0-9a-f]{4,}\?"#),
          let qm = qre.matches(in: tail, range: full).last
    else { return nil }

    var found: String?
    if let fre = try? NSRegularExpression(pattern: #"Found: .*"#),
       let fm = fre.matches(in: tail, range: full).last {
        found = ns.substring(with: fm.range)
    }
    return Pending(query: ns.substring(with: qm.range), found: found)
}

final class Model: ObservableObject {
    @Published var pending: Pending?
}

struct IslandView: View {
    let pending: Pending
    let act: (String) -> Void

    var body: some View {
        HStack(spacing: 14) {
            Image(systemName: "lock.shield.fill")
                .font(.system(size: 22, weight: .semibold))
                .foregroundStyle(.orange)

            VStack(alignment: .leading, spacing: 2) {
                Text(pending.query.replacingOccurrences(of: "Send credential for ", with: ""))
                    .font(.system(size: 13, weight: .semibold))
                    .lineLimit(1)
                Text(pending.found ?? "Bitwarden Agent Access")
                    .font(.system(size: 11))
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
            }

            Spacer(minLength: 8)

            Button("Deny") { act("n") }
                .buttonStyle(.bordered)
            Button("10m") { act("a") }
                .buttonStyle(.bordered)
            Button("Approve") { act("y") }
                .buttonStyle(.borderedProminent)
                .keyboardShortcut(.defaultAction)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 12)
        .frame(width: 520)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 22, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 22, style: .continuous)
                .strokeBorder(.white.opacity(0.12), lineWidth: 1)
        )
    }
}

let model = Model()

final class PanelController {
    let panel: NSPanel

    init() {
        panel = NSPanel(
            contentRect: NSRect(x: 0, y: 0, width: 520, height: 72),
            styleMask: [.nonactivatingPanel, .borderless],
            backing: .buffered,
            defer: false
        )
        panel.level = .statusBar
        panel.isFloatingPanel = true
        panel.hidesOnDeactivate = false
        panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary, .stationary]
        panel.backgroundColor = .clear
        panel.isOpaque = false
        panel.hasShadow = true
        panel.isMovableByWindowBackground = true
        panel.contentView = NSHostingView(rootView: EmptyView())
    }

    func show(_ pending: Pending) {
        let host = NSHostingView(rootView: IslandView(pending: pending) { key in
            _ = run([tmux, "send-keys", "-t", session, key])
            log("KEY \(key)")
        })
        host.layout()
        let size = host.fittingSize
        panel.contentView = host
        panel.setContentSize(size)

        if let screen = NSScreen.main {
            let f = screen.frame
            panel.setFrameOrigin(NSPoint(
                x: f.midX - size.width / 2,
                y: f.maxY - size.height - 8
            ))
        }
        panel.orderFrontRegardless()
    }

    func hide() {
        panel.orderOut(nil)
    }
}

let controller = PanelController()
var shown: Pending?
var lastQuery: String?

let timer = Timer(timeInterval: pollInterval, repeats: true) { _ in
    let pending = currentPending()
    if let pending {
        if pending.query != lastQuery {
            lastQuery = pending.query
            shown = pending
            controller.show(pending)
            log("SHOW \(pending.query)")
        }
    } else {
        if shown != nil {
            shown = nil
            controller.hide()
            log("HIDE")
        }
        lastQuery = nil
    }
}

NSApplication.shared.setActivationPolicy(.accessory)
RunLoop.main.add(timer, forMode: .common)
NSApplication.shared.run()
