# Tata Motors CV - Tablet UX mock (v2)

Static site, no build step. Stage is 1280 x 800 and scales to fit any screen.

Flow: Home (product + QR)
  - left screen: Product specification (PDF pages). Reach it with the left arrow or a swipe right.
  - right screen: Video grid -> tap a video -> Close video -> back to grid. Reach it with the right arrow or a swipe left.
Swipe back from either screen returns to Home. Mouse drag and keyboard arrow keys also work on desktop.

## Host on GitHub Pages
Upload everything to a repo (index.html at root) > Settings > Pages > Deploy from branch `main` / root.

## Replace placeholders
- Product image: assets/img/hero-truck.png (transparent background)
- QR: assets/img/qr.png (currently links to https://cv.tatamotors.com/better-always)
- Spec PDF: assets/pdf/Tata-Motors-Better-Always.pdf and its page images assets/img/spec-page-1..7.jpg (render with: pdftoppm -jpeg -jpegopt quality=90 -r 200 file.pdf assets/img/spec-page)
- Videos: assets/video/video-1..6.mp4 (video-1 is the Better Always showcase; videos 2-4 use client thumbnails but still play dummy clips; 5-6 are placeholders) with posters assets/img/video-1..6.jpg (titles are in js/app.js)
