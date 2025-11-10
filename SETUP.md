# Setup Instructions

## Quick Start

1. **Install Dependencies**
   ```bash
   cd frontend-worker
   npm install
   ```

2. **Configure Auth API URL**
   
   Create a `.env.local` file:
   ```bash
   echo "NEXT_PUBLIC_AUTH_API_URL=https://your-auth-worker-url.workers.dev" > .env.local
   ```
   
   Or update the default URL in `lib/api.ts` line 2.

3. **Run Development Server**
   ```bash
   npm run dev
   ```

4. **Open in Browser**
   - Navigate to http://localhost:3000
   - You should see the beautiful landing page!

## Features

✅ **Landing Page** (`/`) - Modern gradient background with call-to-action buttons
✅ **Login Page** (`/login`) - Clean, Linear-inspired sign-in form
✅ **Signup Page** (`/signup`) - Beautiful registration form with optional fields
✅ **Dashboard** (`/dashboard`) - Protected profile page showing user information

## Design Highlights

- 🎨 **Linear-inspired Design** - Dark theme with purple gradients
- ✨ **Smooth Animations** - Fade-in and slide-in effects
- 🔒 **Protected Routes** - Automatic redirect to login if not authenticated
- 📱 **Responsive** - Works on all screen sizes
- 🎯 **Type-safe** - Full TypeScript support

## API Integration

The frontend connects to your auth-worker API:
- `POST /signup` - Create new account
- `POST /login` - Sign in
- `GET /profile` - Get user profile (requires Bearer token)

## Customization

### Change Colors
Edit `app/globals.css` to modify the color scheme.

### Update Styling
All components use Tailwind CSS. Modify classes in component files.

### Add More Pages
Create new files in `app/` directory following Next.js 14 App Router conventions.

## Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Import project in Vercel
3. Add environment variable: `NEXT_PUBLIC_AUTH_API_URL`
4. Deploy!

### Cloudflare Pages
1. Install Wrangler: `npm install -g wrangler`
2. Run: `wrangler pages deploy .next`
3. Configure environment variables in Cloudflare dashboard

## Troubleshooting

**Issue: API calls failing**
- Check that your auth-worker is deployed and accessible
- Verify the `NEXT_PUBLIC_AUTH_API_URL` is correct
- Check browser console for CORS errors

**Issue: Styles not loading**
- Run `npm install` again
- Clear `.next` folder and rebuild
- Check that Tailwind CSS is properly configured

**Issue: TypeScript errors**
- Run `npm install` to ensure all types are installed
- Check `tsconfig.json` paths are correct

