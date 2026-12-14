"""A tiny signaling server for Shadow & Flame multiplayer.

It speaks the same small protocol as the public PeerJS server the game uses by default:
browsers connect over a WebSocket with ?id=..., and the server passes OFFER / ANSWER /
CANDIDATE / LEAVE messages between ids. Game traffic never goes through it; once two
browsers have shaken hands they talk directly over WebRTC.

Use it for tests, or to host battles without the public server:

    pip install websockets
    python3 tools/signal_server.py --port 9000

Then open the game with the server in the link, for example:

    https://btogs100.github.io/shadow-and-flame/play/?signal=wss://your-host/peerjs

(or set window.SF_SIGNAL to that address before hosting or joining). Every player in a
battle must use the same signaling server. Browsers only allow ws:// (not wss://) from
pages served over plain http, such as a local copy.
"""
import argparse, asyncio, json
from urllib.parse import urlparse, parse_qs
import websockets

clients = {}  # id -> websocket
waiting = {}  # id -> [(deadline, message)]: like the public server, messages for an absent id wait a few seconds
HOLD = 5.0


async def handle(ws):
    path = ws.request.path if hasattr(ws, 'request') else ws.path
    q = parse_qs(urlparse(path).query)
    pid = (q.get('id') or [''])[0]
    if not pid or any(not (ch.isalnum() or ch in '-_') for ch in pid):
        await ws.send(json.dumps({'type': 'ERROR', 'payload': {'msg': 'bad id'}}))
        return
    if pid in clients:
        await ws.send(json.dumps({'type': 'ID-TAKEN', 'payload': {'msg': 'id is taken'}}))
        return
    clients[pid] = ws
    await ws.send(json.dumps({'type': 'OPEN'}))
    now = asyncio.get_event_loop().time()
    for dl, msg in waiting.pop(pid, []):
        if dl > now:
            await ws.send(msg)
    try:
        async for raw in ws:
            try:
                m = json.loads(raw)
            except ValueError:
                continue
            t = m.get('type')
            if t == 'HEARTBEAT':
                continue
            if t in ('OFFER', 'ANSWER', 'CANDIDATE', 'LEAVE'):
                dst = clients.get(m.get('dst'))
                if dst:
                    await dst.send(json.dumps({'type': t, 'src': pid, 'dst': m.get('dst'), 'payload': m.get('payload')}))
                elif t != 'LEAVE' and isinstance(m.get('dst'), str):
                    msg = json.dumps({'type': t, 'src': pid, 'dst': m['dst'], 'payload': m.get('payload')})
                    waiting.setdefault(m['dst'], []).append((asyncio.get_event_loop().time() + HOLD, msg))
                    if t == 'OFFER':
                        asyncio.get_event_loop().call_later(HOLD, expire, m['dst'], msg, ws, pid)
    except websockets.ConnectionClosed:
        pass
    finally:
        if clients.get(pid) is ws:
            del clients[pid]


def expire(dst, msg, src_ws, src_id):
    # still undelivered after HOLD seconds: tell the sender nobody holds that id
    q = waiting.get(dst, [])
    if any(x[1] == msg for x in q):
        waiting[dst] = [x for x in q if x[1] != msg]
        asyncio.ensure_future(src_ws.send(json.dumps({'type': 'EXPIRE', 'src': dst, 'dst': src_id})))


async def main(port):
    async with websockets.serve(handle, '0.0.0.0', port):
        print(f'signaling on ws://localhost:{port}/peerjs', flush=True)
        await asyncio.Future()


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--port', type=int, default=9000)
    asyncio.run(main(ap.parse_args().port))
