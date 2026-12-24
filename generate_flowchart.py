import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import Polygon, Ellipse

# Create figure with high resolution
fig, ax = plt.subplots(figsize=(15.5, 6.8), dpi=300)
ax.set_xlim(0, 15.5)
ax.set_ylim(0, 7)
ax.axis('off')

FONT_FAMILY = 'sans-serif'
BORDER_COLOR = '#111111'
LINE_WIDTH = 1.6

GREEN_FILL = '#DDF4DF'       # Oval START
PINK_FILL = '#FCE2E3'        # Oval STOP
BLUE_FILL = '#E6F0FA'        # Standard Process Rectangle
YELLOW_FILL = '#FFF2CC'      # Parallelogram Data Input/Output

# Helper: Draw Oval (Start / Stop)
def draw_oval(cx, cy, w, h, text, fill_color):
    ellipse = Ellipse((cx, cy), w, h, facecolor=fill_color, edgecolor=BORDER_COLOR, linewidth=LINE_WIDTH, zorder=3)
    ax.add_patch(ellipse)
    ax.text(cx, cy, text, ha='center', va='center', fontsize=11.5, fontweight='bold', fontfamily=FONT_FAMILY, color='#111111', zorder=4)

# Helper: Draw Rectangle Process Box with bold title
def draw_rect(x, y, w, h, title, details, fill_color=BLUE_FILL):
    rect = patches.Rectangle((x, y), w, h, facecolor=fill_color, edgecolor=BORDER_COLOR, linewidth=LINE_WIDTH, zorder=3)
    ax.add_patch(rect)
    cx = x + w / 2
    cy = y + h / 2
    if details:
        ax.text(cx, cy + 0.38, title, ha='center', va='center', fontsize=9.5, fontweight='bold', fontfamily=FONT_FAMILY, color='#111111', zorder=4)
        ax.text(cx, cy - 0.28, details, ha='center', va='center', fontsize=8.5, fontfamily=FONT_FAMILY, color='#222222', zorder=4, linespacing=1.35)
    else:
        ax.text(cx, cy, title, ha='center', va='center', fontsize=9.5, fontweight='bold', fontfamily=FONT_FAMILY, color='#111111', zorder=4)

# Helper: Draw Parallelogram (Input / Output Data Box) with bold title
def draw_parallelogram(x, y, w, h, title, details, fill_color=YELLOW_FILL, skew=0.35):
    pts = [
        [x + skew, y],
        [x + w, y],
        [x + w - skew, y + h],
        [x, y + h]
    ]
    poly = Polygon(pts, closed=True, facecolor=fill_color, edgecolor=BORDER_COLOR, linewidth=LINE_WIDTH, zorder=3)
    ax.add_patch(poly)
    cx = x + w / 2
    cy = y + h / 2
    if details:
        ax.text(cx, cy + 0.38, title, ha='center', va='center', fontsize=9.5, fontweight='bold', fontfamily=FONT_FAMILY, color='#111111', zorder=4)
        ax.text(cx, cy - 0.28, details, ha='center', va='center', fontsize=8.5, fontfamily=FONT_FAMILY, color='#222222', zorder=4, linespacing=1.35)
    else:
        ax.text(cx, cy, title, ha='center', va='center', fontsize=9.5, fontweight='bold', fontfamily=FONT_FAMILY, color='#111111', zorder=4)

# Helper: Draw Arrow
def draw_arrow(x1, y1, x2, y2):
    ax.annotate(
        '', xy=(x2, y2), xytext=(x1, y1),
        arrowprops=dict(facecolor=BORDER_COLOR, edgecolor=BORDER_COLOR, arrowstyle='->', lw=1.6, mutation_scale=15),
        zorder=5
    )

# Geometry
y_top = 3.9
h_top = 2.4
cy_top = y_top + h_top / 2

y_bot = 0.7
h_bot = 2.4
cy_bot = y_bot + h_bot / 2

w_oval = 1.85
h_oval = 1.45
w_box = 2.45

# Column positions
x1 = 0.5
x2 = 3.25
x3 = 6.35
x4 = 9.45
x5 = 12.55

# --- ROW 1 (Left to Right) ---
# 1. Start Oval
draw_oval(x1 + w_oval/2, cy_top, w_oval, h_oval, "START", GREEN_FILL)
draw_arrow(x1 + w_oval, cy_top, x2, cy_top)

# 2. Import Libraries (Blue Rect)
draw_rect(x2, y_top, w_box, h_top,
          "Import libraries:",
          "PyTorch, Torchvision,\nOpenCV, NumPy,\nMatplotlib, FastAPI")
draw_arrow(x2 + w_box, cy_top, x3, cy_top)

# 3. Load Dataset (Yellow Parallelogram)
draw_parallelogram(x3, y_top, w_box, h_top,
                   "Load facial dataset:",
                   "140,000+ real & fake faces\n(FFHQ, CelebA-HQ,\nStyleGAN, Diffusion)")
draw_arrow(x3 + w_box, cy_top, x4, cy_top)

# 4. Preprocess Data (Blue Rect)
draw_rect(x4, y_top, w_box, h_top,
          "Preprocess data:",
          "- Haar Cascade Face Crop\n- Reshape to 224 x 224 x 3\n- Normalise (ImageNet)")
draw_arrow(x4 + w_box, cy_top, x5, cy_top)

# 5. Build CNN Model (Blue Rect)
draw_rect(x5, y_top, w_box, h_top,
          "Build CNN model:",
          "EfficientNet-B0 (MBConv),\nGlobal AvgPool, Dropout(0.4),\nDense(1280, 1), Sigmoid")

# Downward connection from Row 1 Col 5 to Row 2 Col 5
draw_arrow(x5 + w_box / 2, y_top, x5 + w_box / 2, y_bot + h_bot)

# --- ROW 2 (Right to Left) ---
# 6. Compile Model (Blue Rect)
draw_rect(x5, y_bot, w_box, h_bot,
          "Compile model:",
          "Adam optimiser (lr=1e-4),\nBinary Cross-Entropy Loss\n(BCEWithLogitsLoss)")
draw_arrow(x5, cy_bot, x4 + w_box, cy_bot)

# 7. Train Model (Blue Rect)
draw_rect(x4, y_bot, w_box, h_bot,
          "Train model:",
          "Batch size 32, 15 epochs,\n15% validation split,\nCosine annealing scheduler")
draw_arrow(x4, cy_bot, x3 + w_box, cy_bot)

# 8. Evaluate on Media (Blue Rect)
draw_rect(x3, y_bot, w_box, h_bot,
          "Evaluate detection:",
          "Images: Spatial inference\nVideos: 16 keyframes,\nTemporal consistency check")
draw_arrow(x3, cy_bot, x2 + w_box, cy_bot)

# 9. Output & Heatmaps (Yellow Parallelogram)
draw_parallelogram(x2, y_bot, w_box, h_bot,
                   "Display verdict & report:",
                   "- Authentic / Deepfake\n- Confidence & Frame Risk\n- Grad-CAM heatmaps")
draw_arrow(x2, cy_bot, x1 + w_oval, cy_bot)

# 10. Stop Oval
draw_oval(x1 + w_oval/2, cy_bot, w_oval, h_oval, "STOP", PINK_FILL)

plt.tight_layout()

out_path = r"c:\Users\Sathwik A\OneDrive\Desktop\TrueLens_starter\truelens_flowchart.png"
plt.savefig(out_path, bbox_inches='tight', dpi=300, facecolor='white')

artifact_path = r"C:\Users\Sathwik A\.gemini\antigravity\brain\00c926f0-502b-4e60-bdbf-bf988d2ead67\truelens_flowchart.png"
plt.savefig(artifact_path, bbox_inches='tight', dpi=300, facecolor='white')

print("SUCCESS: Polished flowchart saved to", out_path)
