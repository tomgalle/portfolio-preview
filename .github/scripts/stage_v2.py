from pathlib import Path
import shutil,hashlib,json
for name,expected in json.loads(Path('.github/archive_v1_shared_assets.json').read_text()).items():
 path=Path(name)
 if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest()!=expected:raise SystemExit('Preserve the V1 archived asset before replacing: '+name)
public=Path("public");public.mkdir(exist_ok=True)
files=['image-admin.html', 'image-admin.js', 'phone-footer.js', 'phone-footer.css', 'index.html', 'phone.html', 'v2-app.js', 'v2-app-100.js', 'v2-content.js', 'v2-content-92.js', 'v2-content-94.js', 'v2-content-96.js', 'v2-content-98.js', 'v2-base.css', 'v2-analytics.js', 'v2-analytics-100.js', 'app.js', 'content.js', 'styles.css', 'cloudscape.js', 'rain.js', 'menu-cloud.js', 'weather.js', 'analytics.js', 'favicon.js', 'press-logos.js', 'v2-summaries.js', 'v2-board.js', 'v2-board-99.js', 'v2-topbar.js', 'v2-cloudscape.js', 'v2-feed.js', 'v2-rain.js', 'v2-arrows.js', 'v2-responsive.css', 'v2.css', 'giphy-thumbnail.css', '.nojekyll', 'robots.txt', 'image-review.html', 'image-review.js', 'image-drop-config.js', 'v2-app-131.js', 'v2-content-131.js', 'v2-base-131.css', 'v2-analytics-131.js', 'v2-board-131.js', 'image-drop.js', 'image-drop.css', 'phone-live/cloudscape.js', 'phone-live/styles.css', 'phone-live/weather.js', 'phone-live/favicon.js', 'phone-live/rain.js', 'phone-live/menu-cloud.js', 'phone-live/content.js', 'phone-live/app.js', 'phone-live/press-logos.js']
for name in files:
 target=public/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(name,target)
for name in ["assets","media","phone-live","Archive","246pm"]:shutil.copytree(name,public/name,dirs_exist_ok=True)

shutil.copytree("versions/V1",public/"archive/V1",dirs_exist_ok=True)
