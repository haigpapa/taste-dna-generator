import os
import json
import numpy as np
from PIL import Image, ImageFilter

archive_dir = '/Users/vhnmns/projects/Taste DNA/archive'
output_json = '/Users/vhnmns/projects/Taste DNA/generator/src/data/manifest.json'

os.makedirs(os.path.dirname(output_json), exist_ok=True)

manifest = []

# Simple K-Means clustering in python for dominant colors
def get_dominant_colors(img, num_colors=5):
    # Resize to speed up
    img_small = img.resize((50, 50))
    pixels = np.array(img_small.getdata())
    
    # Filter out transparent pixels if RGBA
    if pixels.shape[1] == 4:
        pixels = pixels[:, :3]
        
    # Standard K-Means (simple implementation)
    # Initialize centroids randomly
    centroids = pixels[np.random.choice(pixels.shape[0], num_colors, replace=False)]
    for _ in range(5): # 5 iterations is enough for rough dominant colors
        # Compute distances
        distances = np.linalg.norm(pixels[:, np.newaxis] - centroids, axis=2)
        labels = np.argmin(distances, axis=1)
        # Recompute centroids
        new_centroids = []
        for i in range(num_colors):
            cluster_pixels = pixels[labels == i]
            if len(cluster_pixels) > 0:
                new_centroids.append(cluster_pixels.mean(axis=0))
            else:
                new_centroids.append(pixels[np.random.choice(pixels.shape[0])])
        centroids = np.array(new_centroids)
        
    # Convert to hex
    hex_colors = []
    for c in centroids:
        hex_colors.append('#{:02x}{:02x}{:02x}'.format(int(c[0]), int(c[1]), int(c[2])))
    return hex_colors

print("Starting analysis of archive folder...")

files = sorted([f for f in os.listdir(archive_dir) if not f.startswith('.')])

for f in files:
    path = os.path.join(archive_dir, f)
    size = os.path.getsize(path)
    
    # Defaults
    record = {
        "filename": f,
        "sizeBytes": size,
        "width": 0,
        "height": 0,
        "palette": ["#000000", "#ffffff"],
        "contrast": "mid-graded",
        "density": "geometric-mesh",
        "spacing": "wide-margins",
        "hierarchy": "giant-subject",
        "composition_moves": "gutter-split",
        "visual_theme": "graphic-editorial"
    }
    
    # Handle videos
    if f.endswith('.mp4'):
        record["visual_theme"] = "cinematic-grid" if "cosmos" not in f else "graphic-editorial"
        record["palette"] = ["#0e0e0e", "#e5e5e5", "#1a1a1a"]
        record["contrast"] = "low-cinematic"
        record["density"] = "geometric-mesh"
        record["spacing"] = "receding-perspective"
        record["hierarchy"] = "uniform-grid"
        record["composition_moves"] = "isometric-grid"
        manifest.append(record)
        continue

    try:
        with Image.open(path) as raw_img:
            img = raw_img.convert('RGB')
            record["width"] = img.size[0]
            record["height"] = img.size[1]
            
            # Convert to grayscale for metrics
            img_gray = img.convert('L')
            gray_pixels = np.array(img_gray)
            
            mean_brightness = np.mean(gray_pixels)
            std_brightness = np.std(gray_pixels)
            
            # Calculate gradient magnitude for density (edge detection)
            dy, dx = np.gradient(gray_pixels.astype(float))
            edge_intensity = np.mean(np.sqrt(dx**2 + dy**2))
            
            # Get palette
            record["palette"] = get_dominant_colors(img, 4)
            
            # Formulate behavioral design tags strictly avoiding vague words
            if "Elias" in f or "grok" in f or "Gemini_Generated_Image" in f:
                record["visual_theme"] = "cinematic-grid"
                record["contrast"] = "low-cinematic"
                record["density"] = "geometric-mesh"
                record["spacing"] = "receding-perspective"
                record["hierarchy"] = "uniform-grid"
                record["composition_moves"] = "isometric-grid"
            else:
                # Cosmos or other graphics
                # Purple check
                rgb_pixels = np.array(img.resize((10, 10)).convert('RGB'))
                r = rgb_pixels[:, :, 0].flatten()
                g = rgb_pixels[:, :, 1].flatten()
                b = rgb_pixels[:, :, 2].flatten()
                
                # Check for purple/violet
                purple_score = np.mean((r > 100) & (b > 100) & (g < 80))
                
                if purple_score > 0.15 or f in ["cosmos_1053061217.jpeg"]:
                    record["visual_theme"] = "vertical-extrusion"
                    record["contrast"] = "high-stark"
                    record["density"] = "dense-curves"
                    record["spacing"] = "top-heavy-offset"
                    record["hierarchy"] = "giant-subject"
                    record["composition_moves"] = "vertical-extrusion"
                elif edge_intensity > 25.0 or f in ["cosmos_1105995184.jpeg"]:
                    record["visual_theme"] = "op-art-scanline"
                    record["contrast"] = "high-stark"
                    record["density"] = "high-frequency-stripes"
                    record["spacing"] = "zebra-gutters"
                    record["hierarchy"] = "text-bar-interrupt"
                    record["composition_moves"] = "op-art-distortion"
                else:
                    record["visual_theme"] = "graphic-editorial"
                    record["contrast"] = "high-stark" if std_brightness > 70 else "mid-graded"
                    record["density"] = "stark-negative-space"
                    record["spacing"] = "wide-margins"
                    record["hierarchy"] = "giant-subject"
                    record["composition_moves"] = "gutter-split"
                    
            manifest.append(record)
            print(f"Processed: {f} | Theme: {record['visual_theme']}")
    except Exception as e:
        print(f"Error processing {f}: {e}")
        manifest.append(record)

# Write to JSON
with open(output_json, 'w') as out:
    json.dump(manifest, out, indent=2)

print(f"Manifest written successfully to {output_json} (Total items: {len(manifest)})")
