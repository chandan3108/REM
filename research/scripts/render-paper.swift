import Foundation
import PDFKit
import AppKit
let doc=PDFDocument(url:URL(fileURLWithPath:CommandLine.arguments[1]))!
for i in 0..<doc.pageCount {
 let p=doc.page(at:i)!
 let rep=NSBitmapImageRep(data:p.thumbnail(of:NSSize(width:1584,height:2050),for:.mediaBox).tiffRepresentation!)!
 try rep.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:"../app/page-\(i).png"))
 print(i,p.string!.count)
}
