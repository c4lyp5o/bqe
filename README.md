# bqe

Best QMS Ever: a small queue system with no accounts. You create a facility and get two codes. The **admin code** opens the dashboard where staff call tickets. The **TV code** opens a display with the number being served and a QR code that visitors scan to join.

## What it does

- Visitors get a ticket on their phone and see how many people are ahead of them.
- Staff call, recall and check in tickets. Every screen updates at once.
- The QR code on the display changes every 30 seconds.
- A phone number is optional, and is stored hashed.

## Run with Docker Compose

1. Copy the example compose file:

   ```bash
   cp compose.example.yml compose.yml
   ```

2. Start it:

   ```bash
   docker compose up -d
   ```

You should see bqe at http://localhost:5000. Its data lives in `./bqe-data`; back that folder up.

If the container stops with a permission error, give the folder to the user bqe runs as: `sudo chown -R 1000:1000 bqe-data`.

## Use it

1. Open bqe and create a facility. Write the admin code down: it is the only way back to the dashboard.
2. On the waiting room screen, open bqe and enter the TV code.
3. Visitors scan the QR code and get a ticket.
4. Press **Call** next to a ticket, then **Arrived** when the person comes.

## Configuration

Every setting is optional. Put the ones you change in `.env`.

| Variable | Default | What it does |
| --- | --- | --- |
| `PORT` | `5000` | Port for the app, the API and live updates |
| `HOST` | `0.0.0.0` | Address to listen on |
| `DATA_DIR` | `/data` in the image, `./data` from source | Holds `bqe.sqlite` and `logs/` |
| `DB_PATH` | `$DATA_DIR/bqe.sqlite` | Database file, if you keep it elsewhere |
| `CLIENT_ORIGIN` | not set | Only when you serve the frontend from another address |
| `TZ` | `Asia/Kuala_Lumpur` | Time zone of the log |

## Run behind a reverse proxy

bqe works behind any reverse proxy (Traefik, Caddy, nginx, a cloud load balancer) or none. Point the proxy at port 5000 of the container.

- **WebSockets**: live updates use `/socket.io/` on the same port. Most proxies pass WebSockets on their own; nginx needs the `Upgrade` and `Connection` headers set.
- **HTTPS**: serve bqe over HTTPS, so admin codes are not sent in the clear. There are no sign-in cookies to set up.
- **Client IP**: bqe does not use client IPs; nothing to set.
- **Close the port**: with a proxy in front, don't publish port 5000 to the network. Remove `ports:` or bind it to `127.0.0.1`.

## Security

There are no accounts: anyone with an admin code controls that queue. bqe does not limit how often someone may try codes, so set a rate limit in your proxy when it is on the internet.

## Development

Setup, commands, tests and releases are in [DEVELOPER.md](DEVELOPER.md). Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE)
