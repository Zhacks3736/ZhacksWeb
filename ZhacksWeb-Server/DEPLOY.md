# 🚀 Deploy Zhacks Web Proxy Server

## What You Have

A **full Ultraviolet-powered proxy server** (like Doge Unblocker) with:
- ✅ Ultraviolet proxy engine
- ✅ Wisp WebSocket server
- ✅ BareMux transport
- ✅ Hacker-themed UI
- ✅ Tab support
- ✅ Full website compatibility

---

## 📋 Deploy to Render (FREE - Recommended)

### Step 1: Push to GitHub

1. Go to [github.com](https://github.com) and create a new repository called `zhacksweb-proxy`
2. Upload all files from `ZhacksWeb-Server` folder:
   - `package.json`
   - `server.js`
   - `uv.config.js`
   - `public/` folder (with all files)

### Step 2: Deploy to Render

1. Go to [render.com](https://render.com) and sign up (free)
2. Click **New → Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Name**: `zhacksweb`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free
5. Click **Create Web Service**
6. Wait 5-10 minutes for deployment
7. Your site will be live at: `https://zhacksweb.onrender.com`

---

## 📋 Deploy to Railway (FREE Alternative)

1. Go to [railway.app](https://railway.app)
2. Sign in with GitHub
3. Click **New Project → Deploy from GitHub repo**
4. Select your `zhacksweb-proxy` repository
5. Railway auto-detects Node.js and deploys
6. Your site will be live at: `https://zhacksweb-production.up.railway.app`

---

## 📋 Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub repository
3. Deploy automatically
4. Note: May have WebSocket limitations on free tier

---

## 🧪 Test Locally First

```bash
cd ZhacksWeb-Server
npm install
npm start
```

Then visit: `http://localhost:3000`

---

## ⚙️ Environment Variables (Optional)

If you want to use a custom domain or port on Render/Railway:

- `PORT` - Server port (auto-set by host)
- `NODE_ENV` - Set to `production`

---

## ✅ After Deployment

1. Visit your deployed URL
2. Try searching for something
3. Try visiting any website (YouTube, Reddit, etc.)
4. Everything should work through the Ultraviolet proxy!

---

## 🆘 Troubleshooting

**Problem**: Service worker not registering  
**Fix**: Make sure site is served over HTTPS (Render/Railway do this automatically)

**Problem**: WebSocket connection fails  
**Fix**: Check that Wisp is properly configured in server.js

**Problem**: Sites not loading  
**Fix**: Check browser console for errors, ensure Ultraviolet scripts loaded

---

## 🎉 Success!

Your Zhacks Web proxy is now live and works exactly like Doge Unblocker!

**Share your deployed URL:**
- `https://zhacksweb.onrender.com` (or whatever you named it)
- Anyone can use it to browse any website privately
