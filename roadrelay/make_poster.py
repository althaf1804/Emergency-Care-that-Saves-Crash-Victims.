"""Make a printable QR poster.  pip install "qrcode[pil]"  then:  python make_poster.py https://your-site"""
import sys
import qrcode

if len(sys.argv) != 2:
    sys.exit("usage: python make_poster.py <app url>")
qrcode.make(sys.argv[1], box_size=14, border=4).save("poster_qr.png")
print("Saved poster_qr.png")
