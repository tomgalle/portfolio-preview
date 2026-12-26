from pathlib import Path
import shutil
public=Path("public");public.mkdir(exist_ok=True)
files=['index.html', 'phone.html', 'v2-app.js', 'v2-content.js', 'v2-content-92.js', 'v2-content-94.js', 'v2-content-96.js', 'v2-content-98.js', 'v2-base.css', 'v2-analytics.js', 'app.js', 'content.js', 'styles.css', 'cloudscape.js', 'rain.js', 'menu-cloud.js', 'weather.js', 'analytics.js', 'favicon.js', 'press-logos.js', 'v2-summaries.js', 'v2-board.js', 'v2-topbar.js', 'v2-cloudscape.js', 'v2-feed.js', 'v2-rain.js', 'v2-arrows.js', 'v2-responsive.css', 'v2.css', 'giphy-thumbnail.css', '.nojekyll', 'robots.txt']
for name in files:shutil.copy2(name,public/name)
for name in ["assets","media","phone-live","Archive","246pm"]:shutil.copytree(name,public/name,dirs_exist_ok=True)
