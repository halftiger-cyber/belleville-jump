"""Local server for Pip's Jump.

Like `python -m http.server`, but tells browsers (including iPhone Safari) to always
check for new files, so changes show up on a normal reload.

    python serve.py          # serves on port 8000
    python serve.py 9000     # or another port
"""
import http.server
import os
import socket
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.js': 'text/javascript', '.webmanifest': 'application/manifest+json'}

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()


def lan_ip():
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(('10.255.255.255', 1))  # no traffic is sent; just picks the LAN interface
            return s.getsockname()[0]
    except OSError:
        return 'your-pc-ip'


if __name__ == '__main__':
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f'PC:     http://localhost:{port}')
    print(f'iPhone: http://{lan_ip()}:{port}   (same Wi-Fi)')
    http.server.ThreadingHTTPServer(('0.0.0.0', port), NoCacheHandler).serve_forever()
