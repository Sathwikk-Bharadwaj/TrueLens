import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import Ellipse, Circle

# High-resolution figure matching the proportions of a clean UML Use Case Diagram
fig, ax = plt.subplots(figsize=(10.5, 9.2), dpi=300)
ax.set_xlim(0, 10.5)
ax.set_ylim(0, 9.2)
ax.axis('off')
fig.patch.set_facecolor('white')
ax.set_facecolor('white')

FONT_FAMILY = 'DejaVu Sans'

# System Boundary Box (right side)
box_x = 3.25
box_y = 0.55
box_w = 6.75
box_h = 8.15

sys_rect = patches.Rectangle(
    (box_x, box_y),
    box_w,
    box_h,
    facecolor='#FAFAFA',
    edgecolor='#1F2937',
    linewidth=1.5,
    zorder=1,
)
ax.add_patch(sys_rect)

# System Title inside boundary
ax.text(
    box_x + box_w / 2,
    box_y + box_h - 0.42,
    'TrueLens System',
    ha='center',
    va='center',
    fontsize=14,
    fontweight='bold',
    fontfamily=FONT_FAMILY,
    color='#111827',
    zorder=3,
)

# Stick-figure Actor (left side)
actor_cx = 1.15
head_cy = 5.35
head_r = 0.30

# Head
head = Circle(
    (actor_cx, head_cy),
    head_r,
    facecolor='white',
    edgecolor='#111827',
    linewidth=1.7,
    zorder=3,
)
ax.add_patch(head)

# Torso
torso_top = head_cy - head_r
torso_bot = 3.95
ax.plot([actor_cx, actor_cx], [torso_top, torso_bot], color='#111827', linewidth=1.7, zorder=3)

# Arms
arm_y = 4.78
ax.plot([actor_cx - 0.52, actor_cx + 0.52], [arm_y, arm_y], color='#111827', linewidth=1.7, zorder=3)

# Legs
leg_bot = 3.22
ax.plot([actor_cx, actor_cx - 0.44], [torso_bot, leg_bot], color='#111827', linewidth=1.7, zorder=3)
ax.plot([actor_cx, actor_cx + 0.44], [torso_bot, leg_bot], color='#111827', linewidth=1.7, zorder=3)

# Actor Label
ax.text(
    actor_cx,
    leg_bot - 0.48,
    'Media Analyst\n(User)',
    ha='center',
    va='center',
    fontsize=11.5,
    fontweight='bold',
    fontfamily=FONT_FAMILY,
    color='#111827',
    linespacing=1.35,
    zorder=3,
)

# Use Cases (8 core TrueLens capabilities)
use_cases = [
    'Upload image or video media',
    'Analyze media via social URL',
    'Get AUTHENTIC / DEEPFAKE verdict',
    'View confidence & threat score',
    'Inspect Grad-CAM heatmap',
    'Review video keyframe timeline',
    'Check source attribution',
    'Export report & view history',
]

oval_cx = box_x + box_w / 2
oval_w = 5.15
oval_h = 0.68

top_cy = box_y + box_h - 1.18
bot_cy = box_y + 0.62
step_y = (top_cy - bot_cy) / (len(use_cases) - 1)

# Connection origin just to the right of the actor's torso/arms
conn_x = actor_cx + 0.56
conn_y = 4.65

for idx, label in enumerate(use_cases):
    cy = top_cy - idx * step_y

    # Association line from actor to left edge of oval
    oval_left_x = oval_cx - oval_w / 2
    ax.plot(
        [conn_x, oval_left_x],
        [conn_y, cy],
        color='#6B7280',
        linewidth=1.3,
        zorder=2,
    )

    # Use Case Oval
    oval = Ellipse(
        (oval_cx, cy),
        oval_w,
        oval_h,
        facecolor='#DFECFA',
        edgecolor='#374151',
        linewidth=1.3,
        zorder=3,
    )
    ax.add_patch(oval)

    # Use Case Text
    ax.text(
        oval_cx,
        cy,
        label,
        ha='center',
        va='center',
        fontsize=10.8,
        fontfamily=FONT_FAMILY,
        color='#111827',
        zorder=4,
    )

plt.tight_layout(pad=0.3)

out_path = r'c:\Users\Sathwik A\OneDrive\Desktop\TrueLens_starter\truelens_use_case_diagram.png'
plt.savefig(out_path, bbox_inches='tight', dpi=300, facecolor='white')
print(f'Saved: {out_path}')
