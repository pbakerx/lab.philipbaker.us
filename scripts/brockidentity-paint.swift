// Paint stray artwork out of an export before it becomes a web tile (/brockidentity).
//
//   swift scripts/brockidentity-paint.swift <in.png> <out.png> <columns>
//
// Fills the left <columns> pixel columns, full height, with the colour of the image's top-left
// pixel (the artboard's flat background), and writes a PNG. Every other pixel is copied unchanged,
// in the image's own colour space, so nothing shifts. Called by brockidentity-import.sh for the
// marks in its PAINT map; never touches the export itself.
import CoreGraphics
import Foundation
import ImageIO

let args = CommandLine.arguments
guard args.count == 4, let cols = Int(args[3]), cols > 0 else {
    FileHandle.standardError.write("usage: brockidentity-paint.swift <in.png> <out.png> <columns>\n".data(using: .utf8)!)
    exit(1)
}
guard let source = CGImageSourceCreateWithURL(URL(fileURLWithPath: args[1]) as CFURL, nil),
      let image = CGImageSourceCreateImageAtIndex(source, 0, nil) else {
    FileHandle.standardError.write("cannot read \(args[1])\n".data(using: .utf8)!)
    exit(1)
}
let w = image.width, h = image.height
let space = image.colorSpace ?? CGColorSpace(name: CGColorSpace.sRGB)!
guard let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0, space: space,
                          bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else {
    FileHandle.standardError.write("cannot make a drawing context\n".data(using: .utf8)!)
    exit(1)
}
ctx.draw(image, in: CGRect(x: 0, y: 0, width: w, height: h))

// a bitmap context's memory runs top row first, so byte 0 is the top-left pixel
let row = ctx.bytesPerRow
let px = ctx.data!.bindMemory(to: UInt8.self, capacity: row * h)
let bg = (px[0], px[1], px[2], px[3])
for y in 0..<h {
    for x in 0..<min(cols, w) {
        let i = y * row + x * 4
        px[i] = bg.0; px[i + 1] = bg.1; px[i + 2] = bg.2; px[i + 3] = bg.3
    }
}

guard let out = ctx.makeImage(),
      let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: args[2]) as CFURL, "public.png" as CFString, 1, nil) else {
    FileHandle.standardError.write("cannot write \(args[2])\n".data(using: .utf8)!)
    exit(1)
}
CGImageDestinationAddImage(dest, out, nil)
if !CGImageDestinationFinalize(dest) { exit(1) }
