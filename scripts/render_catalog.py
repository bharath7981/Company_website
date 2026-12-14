"""Render the validated public catalog supplied by the Node build or dev server."""
import base64
import io
import json
import sys
from xml.sax.saxutils import escape

from PIL import Image as Photo, ImageOps
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Image, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

NAVY = colors.HexColor("#111D2B")
YELLOW = colors.HexColor("#FFB800")
GREY = colors.HexColor("#F5F7FA")
MUTED = colors.HexColor("#435167")
WIDTH, HEIGHT = A4


def paragraph(text, size=10, bold=False, color=NAVY):
    style = ParagraphStyle("catalog", fontName="Helvetica-Bold" if bold else "Helvetica",
                           fontSize=size, leading=size * 1.32, textColor=color)
    return Paragraph(escape(text.replace("₹", "INR")), style)


def product_photo(encoded):
    with Photo.open(io.BytesIO(base64.b64decode(encoded))) as image:
        image = ImageOps.exif_transpose(image).convert("RGBA")
        image.thumbnail((680, 520), Photo.Resampling.LANCZOS)
        background = Photo.new("RGB", image.size, "white")
        background.paste(image, mask=image.getchannel("A"))
        stream = io.BytesIO()
        background.save(stream, format="JPEG", quality=82)
        stream.seek(0)
        factor = min(195 / image.width, 144 / image.height)
        return Image(stream, width=image.width * factor, height=image.height * factor)


def page_frame(canvas, document):
    canvas.setFillColor(NAVY)
    canvas.rect(0, HEIGHT - 53, WIDTH, 53, fill=1, stroke=0)
    canvas.setFillColor(YELLOW)
    canvas.rect(0, HEIGHT - 56, WIDTH, 3, fill=1, stroke=0)
    canvas.setFont("Helvetica-Bold", 15)
    canvas.drawString(34, HEIGHT - 33, "Lakshmi PU Components")
    canvas.setFillColor(colors.white)
    canvas.setFont("Helvetica", 10)
    canvas.drawRightString(WIDTH - 34, HEIGHT - 32, "PRODUCT CATALOG")
    canvas.setStrokeColor(colors.HexColor("#DCE2E9"))
    canvas.line(34, 49, WIDTH - 34, 49)
    canvas.setFillColor(MUTED)
    canvas.setFont("Helvetica", 9)
    canvas.drawString(34, 32, "Hyderabad, India  |  +91 63017 73432  |  info@lakshmipupads.com")
    canvas.drawRightString(WIDTH - 34, 32, str(document.page))


def render(products):
    out = io.BytesIO()
    doc = SimpleDocTemplate(out, pagesize=A4, title="Lakshmi PU Components | Product Catalog",
                            author="Sri Laxmi Ganapathi Enterprises", leftMargin=30,
                            rightMargin=30, topMargin=72, bottomMargin=60)
    story = []
    for product in products:
        if story:
            story.append(PageBreak())
        story.extend([paragraph(product["cat"], 10, True, MUTED), Spacer(1, 5),
                      paragraph(product["name"], 23, True), Spacer(1, 12)])
        pricing = [paragraph(product["price"] + " " + product["unit"], 18, True),
                   Spacer(1, 8), paragraph("Minimum order  " + product["minOrder"])]
        hero = Table([[product_photo(product["image"]), pricing]], colWidths=[216, 303])
        hero.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                                  ("BACKGROUND", (1, 0), (1, 0), GREY),
                                  ("LEFTPADDING", (1, 0), (1, 0), 18)]))
        story.extend([hero, Spacer(1, 16), paragraph(product["description"]), Spacer(1, 16)])
        if product["specs"]:
            rows = [[paragraph("Specifications", 10, True, colors.white),
                     paragraph("Details", 10, True, colors.white)]]
            rows.extend([paragraph(s["label"], 9, True), paragraph(s["value"], 9)] for s in product["specs"])
            table = Table(rows, colWidths=[158, 361], repeatRows=1, splitInRow=1)
            table.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), NAVY),
                                       ("ROWBACKGROUNDS", (0, 1), (-1, -1), [GREY, colors.white]),
                                       ("VALIGN", (0, 0), (-1, -1), "TOP"),
                                       ("TOPPADDING", (0, 0), (-1, -1), 6),
                                       ("BOTTOMPADDING", (0, 0), (-1, -1), 6)]))
            story.append(table)
    if not story:
        story.append(paragraph("Contact us for the current product range."))
    doc.build(story, onFirstPage=page_frame, onLaterPages=page_frame)
    return out.getvalue()


if __name__ == "__main__":
    sys.stdout.buffer.write(render(json.load(sys.stdin)))
