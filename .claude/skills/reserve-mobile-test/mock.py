import json, os, sys, http.server, urllib.parse
SITE, FX, PORT = sys.argv[1], sys.argv[2], int(sys.argv[3])
def fx(n):
    with open(os.path.join(FX, n), encoding='utf-8') as f: return json.load(f)
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=SITE, **k)
    def send_json(s, o):
        b = json.dumps(o, ensure_ascii=False).encode(); s.send_response(200)
        s.send_header('Content-Type', 'application/json'); s.send_header('Content-Length', len(b)); s.end_headers(); s.wfile.write(b)
    def do_GET(s):
        u = urllib.parse.urlparse(s.path); q = urllib.parse.parse_qs(u.query)
        if u.path == '/api/public/info': return s.send_json(fx('info.json'))
        if u.path == '/api/public/calendar':
            m = q['month'][0]; p = os.path.join(FX, f'cal-{m}.json')
            return s.send_json(fx(f'cal-{m}.json') if os.path.exists(p) else {'days': {}, 'roomList': fx('cal-2027-01.json')['roomList']})
        if u.path == '/api/public/search': return s.send_json(fx('search.json'))
        if u.path.startswith('/api/'): return s.send_json({})
        return super().do_GET()
    def do_POST(s):
        n = int(s.headers.get('Content-Length', 0)); body = json.loads(s.rfile.read(n) or b'{}')
        if s.path == '/api/public/quote':
            rooms = {r['id']: r for r in fx('search.json')['rooms']}; items = []; tot = 0
            for it in body['items']:
                r = rooms[it['room_id']]; t = r['room_amount']; tot += t
                items.append({'room_name': r['name'], 'guests': it['guests'], 'total': t, 'room_amount': t, 'extra_amount': 0, 'nights': r['nights'], 'options': []})
            return s.send_json({'items': items, 'total': tot})
        if s.path == '/api/public/reserve':
            return s.send_json({'code': 'DH261217-0001', 'bank': '기업은행 000-000000-00-000 윤석영', 'total': 120000, 'deadline': '12/18(금) 11:00', 'phone': '010-4589-1415'})
        return s.send_json({})
    def log_message(s, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
