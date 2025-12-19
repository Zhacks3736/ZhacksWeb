import express from 'express';
import { createServer } from 'http';
import { uvPath } from '@titaniumnetwork-dev/ultraviolet';
import { baremuxPath } from '@mercuryworkshop/bare-mux/node';
import { epoxyPath } from '@mercuryworkshop/epoxy-transport';
import wisp from '@mercuryworkshop/wisp-js/server';
import compression from 'compression';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const server = createServer(app);
const PORT = process.env.PORT || 3000;

// Compression
app.use(compression());

// Serve static files (your frontend)
app.use(express.static(join(__dirname, 'public')));

// Serve Ultraviolet scripts
app.use('/uv/', express.static(uvPath));

// Serve bare-mux
app.use('/baremux/', express.static(baremuxPath));

// Serve epoxy transport
app.use('/epoxy/', express.static(epoxyPath));

// Ultraviolet service worker route
app.get('/uv/uv.config.js', (req, res) => {
    res.sendFile(join(__dirname, 'uv.config.js'));
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Zhacks Web Proxy Server Running' });
});

// Catch-all route - serve index.html
app.get('*', (req, res) => {
    res.sendFile(join(__dirname, 'public', 'index.html'));
});

// WebSocket upgrade for Wisp
server.on('upgrade', (req, socket, head) => {
    if (req.url.endsWith('/wisp/')) {
        wisp.routeRequest(req, socket, head);
    } else {
        socket.end();
    }
});

server.listen(PORT, () => {
    console.log(`🎭 Zhacks Web Proxy Server`);
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🌐 Access at: http://localhost:${PORT}`);
    console.log(`✅ Ultraviolet proxy ready`);
});
