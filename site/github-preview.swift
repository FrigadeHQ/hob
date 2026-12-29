// From the repository root on macOS: swift site/github-preview.swift
import CoreText
import Foundation
import ImageIO

enum PreviewError: Error {
    case invalidArtwork, invalidWordmark, missingFont, drawingFailed, invalidPNG
}

let assets = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
    .appendingPathComponent("public/marketing/assets")
let source = assets.appendingPathComponent("og-image.png")
guard let image = CGImageSourceCreateWithURL(source as CFURL, nil),
      let original = CGImageSourceCreateImageAtIndex(image, 0, nil),
      original.width == 1200, original.height == 630 else { throw PreviewError.invalidArtwork }
guard let space = CGColorSpace(name: CGColorSpace.sRGB),
      let canvas = CGContext(data: nil, width: 1280, height: 640, bitsPerComponent: 8,
        bytesPerRow: 0, space: space, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)
else { throw PreviewError.drawingFailed }

// Keep the site's overlay coordinates relative to the top left of the artwork.
// Crop 15 pixels off the top and bottom for GitHub's 2:1 aspect ratio.
func rect(_ x: CGFloat, _ y: CGFloat, _ width: CGFloat, _ height: CGFloat) -> CGRect {
    CGRect(x: x, y: 630 - y - height, width: width, height: height)
}
canvas.interpolationQuality = .high
canvas.scaleBy(x: 1280 / 1200, y: 1280 / 1200)
canvas.translateBy(x: 0, y: -15)
canvas.draw(original, in: rect(0, 0, 1200, 630))
canvas.setFillColor(CGColor(gray: 1, alpha: 1))
canvas.fill(rect(124, 65, 222, 44))
canvas.fill(rect(901, 586, 240, 16))

// Each path in the pixel wordmark consists of horizontal runs one unit high.
// Fill them together so adjacent rows have no antialiasing seams.
let svg = try String(contentsOf: assets.appendingPathComponent("wainscot-wordmark.svg"), encoding: .utf8)
let runs = svg.matches(of: #/M([\d.]+) (\d+)h(\d+)v1h-\d+z/#)
guard !runs.isEmpty, runs.count == svg.filter({ $0 == "M" }).count else { throw PreviewError.invalidWordmark }
let unit: CGFloat = 36 / 11
for run in runs {
    guard let x = Double(run.1), let y = Double(run.2), let width = Double(run.3)
    else { throw PreviewError.invalidWordmark }
    canvas.addRect(rect(128 + x * unit, 69 + y * unit, width * unit, unit))
}
canvas.setFillColor(CGColor(gray: 23 / 255, alpha: 1))
canvas.fillPath()

// Replace only the old URL inside the button, preserving its corners and shadow.
canvas.setFillColor(CGColor(srgbRed: 136 / 255, green: 88 / 255, blue: 1, alpha: 1))
canvas.fill(rect(84, 523, 92, 31))

let fontURL = assets.deletingLastPathComponent().appendingPathComponent("fonts/hanken-grotesk.ttf")
guard let provider = CGDataProvider(url: fontURL as CFURL),
      let font = CGFont(provider) else { throw PreviewError.missingFont }
func draw(_ text: String, size: CGFloat, weight: Int, color: CGColor,
          x: CGFloat, baseline: CGFloat, centered: Bool = false) {
    let descriptor = CTFontDescriptorCreateWithAttributes([
        kCTFontVariationAttribute: [0x77676874: weight] // wght
    ] as CFDictionary)
    let line = CTLineCreateWithAttributedString(NSAttributedString(string: text, attributes: [
        .init(kCTFontAttributeName as String): CTFontCreateWithGraphicsFont(font, size, nil, descriptor),
        .init(kCTForegroundColorAttributeName as String): color
    ]))
    let offset = centered ? CTLineGetTypographicBounds(line, nil, nil, nil) / 2 : 0
    canvas.textPosition = CGPoint(x: x - offset, y: 630 - baseline)
    CTLineDraw(line, canvas)
}
draw("Wainscot", size: 18, weight: 700, color: CGColor(gray: 1, alpha: 1),
     x: 129.5, baseline: 545, centered: true)
draw("Ask Wainscot anything, or drop files here", size: 9, weight: 400,
     color: CGColor(srgbRed: 131 / 255, green: 123 / 255, blue: 117 / 255, alpha: 1), x: 901, baseline: 598)

let png = NSMutableData()
guard let result = canvas.makeImage(),
      let destination = CGImageDestinationCreateWithData(png, "public.png" as CFString, 1, nil)
else { throw PreviewError.drawingFailed }
CGImageDestinationAddImage(destination, result, nil)
guard CGImageDestinationFinalize(destination), png.length < 1_000_000 else { throw PreviewError.invalidPNG }
// Keep the upload separate from the repository, even when run from its root.
let directory: URL
if let path = CommandLine.arguments.dropFirst().first {
    directory = URL(fileURLWithPath: path, isDirectory: true)
} else {
    directory = try FileManager.default.url(for: .downloadsDirectory, in: .userDomainMask,
                                            appropriateFor: nil, create: true)
}
let output = directory.appendingPathComponent("wainscot-github.png")
try png.write(to: output, options: [])
print(output.path)
