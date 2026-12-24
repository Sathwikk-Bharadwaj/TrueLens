import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

# High-resolution figure matching the proportions of the reference Sequence Diagram
fig, ax = plt.subplots(figsize=(15.2, 9.0), dpi=300)
ax.set_xlim(0, 15.2)
ax.set_ylim(0, 9.0)
ax.axis('off')
fig.patch.set_facecolor('white')
ax.set_facecolor('white')

FONT_FAMILY = 'DejaVu Sans'

# 7 Lifelines representing the complete TrueLens Image & Temporal Video pipeline
lifelines = [
    'User',
    'React UI',
    'FastAPI\nBackend',
    'OpenCV\nFrame & Face',
    'EfficientNet-B0\n& Grad-CAM',
    'Temporal\nAnalyzer',
    '2D-FFT\nAttribution',
]

n_cols = len(lifelines)
xs = [1.15 + i * 2.15 for i in range(n_cols)]

box_w = 1.76
box_h = 0.86
box_y = 7.82

# Draw Lifeline Header Boxes and Vertical Dashed Lifelines
lifeline_bottom = 0.42
for x, label in zip(xs, lifelines):
    box = FancyBboxPatch(
        (x - box_w / 2, box_y),
        box_w,
        box_h,
        boxstyle='round,pad=0.02,rounding_size=0.10',
        facecolor='#DFECFA',
        edgecolor='#374151',
        linewidth=1.3,
        zorder=3,
    )
    ax.add_patch(box)

    ax.text(
        x,
        box_y + box_h / 2,
        label,
        ha='center',
        va='center',
        fontsize=9.8,
        fontweight='semibold',
        fontfamily=FONT_FAMILY,
        color='#111827',
        linespacing=1.25,
        zorder=4,
    )

    # Vertical dashed lifeline
    ax.plot(
        [x, x],
        [box_y, lifeline_bottom],
        color='#6B7280',
        linestyle='--',
        linewidth=1.15,
        zorder=1,
    )

# 12-step Sequence Flow including Temporal Video Detection
messages = [
    (0, 1, '1. Upload media / URL'),
    (1, 2, '2. POST /api/analyze/upload'),
    (2, 3, '3. Sample 16 keyframes & crop'),
    (3, 2, '4. 224x224 face tensors'),
    (2, 4, '5. Frame-wise CNN & Grad-CAM'),
    (4, 2, '6. Frame scores & heatmaps'),
    (2, 5, '7. Evaluate temporal variance'),
    (5, 2, '8. Consistency score & peak frame'),
    (2, 6, '9. Analyze peak-frame spectrum'),
    (6, 2, '10. Source family & metrics'),
    (2, 1, '11. JSON forensic response'),
    (1, 0, '12. Render verdict & timeline'),
]

top_msg_y = 7.22
bot_msg_y = 0.82
step_y = (top_msg_y - bot_msg_y) / (len(messages) - 1)

for idx, (src, dst, text) in enumerate(messages):
    y = top_msg_y - idx * step_y
    x1 = xs[src]
    x2 = xs[dst]

    # Arrow
    ax.annotate(
        '',
        xy=(x2, y),
        xytext=(x1, y),
        arrowprops=dict(
            arrowstyle='-|>',
            facecolor='#1F2937',
            edgecolor='#1F2937',
            linewidth=1.4,
            mutation_scale=13,
            shrinkA=2,
            shrinkB=2,
        ),
        zorder=4,
    )

    # Label centered above the arrow, with white background pad so dashed lifelines never cut through text
    mid_x = (x1 + x2) / 2
    ax.text(
        mid_x,
        y + 0.13,
        text,
        ha='center',
        va='bottom',
        fontsize=9.3,
        fontfamily=FONT_FAMILY,
        color='#111827',
        bbox=dict(facecolor='white', edgecolor='none', pad=1.2),
        zorder=5,
    )

plt.tight_layout(pad=0.3)

out_path = r'c:\Users\Sathwik A\OneDrive\Desktop\TrueLens_starter\truelens_sequence_diagram.png'
plt.savefig(out_path, bbox_inches='tight', dpi=300, facecolor='white')
print(f'Saved: {out_path}')
