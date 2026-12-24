import os
from PIL import Image, ImageDraw, ImageFont

# Code snippet for TrueLens designed to fit 1 single page in Word (~40 lines)
code_text = """# 1. Import libraries
import os, cv2, numpy as np, matplotlib.pyplot as plt
import torch, torch.nn as nn
from torchvision import models, transforms
from PIL import Image
from sklearn.metrics import classification_report, confusion_matrix

device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

# 2. Load and prepare data (140,000+ Real & Synthetic Face Dataset)
class_names = ['Authentic', 'Deepfake']
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

def crop_face(img_rgb):
    gray = cv2.cvtColor(img_rgb, cv2.COLOR_RGB2GRAY)
    faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(60, 60))
    if len(faces) == 0: return img_rgb
    x, y, w, h = max(faces, key=lambda b: b[2] * b[3])
    return img_rgb[y:y+h, x:x+w]

transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

# 3. Build the CNN Model (EfficientNet-B0 Forensic Backbone)
def build_truelens_model():
    model = models.efficientnet_b0(weights=models.EfficientNet_B0_Weights.DEFAULT)
    for param in model.features[:4].parameters(): param.requires_grad = False
    in_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        nn.Dropout(p=0.4),
        nn.Linear(in_features, 1)  # Binary logit output (Authentic vs Deepfake)
    )
    return model.to(device)

model = build_truelens_model()
criterion = nn.BCEWithLogitsLoss()
optimizer = torch.optim.Adam(filter(lambda p: p.requires_grad, model.parameters()), lr=1e-4)

# 4. Train Model with Validation
def train_epoch(model, dataloader):
    model.train()
    total_loss, total_correct, n = 0.0, 0, 0
    for x, y in dataloader:
        x, y = x.to(device), y.float().unsqueeze(1).to(device)
        optimizer.zero_grad()
        out = model(x)
        loss = criterion(out, y)
        loss.backward()
        optimizer.step()
        preds = (torch.sigmoid(out) >= 0.5).int()
        total_loss += loss.item() * len(y)
        total_correct += (preds == y.int()).sum().item()
        n += len(y)
    return total_loss / n, total_correct / n

# 5. Evaluate on 16 Video Keyframes & Temporal Consistency
def evaluate_video(model, keyframes_rgb):
    model.eval()
    scores = []
    with torch.no_grad():
        for frame in keyframes_rgb:  # 16 uniform sampled frames
            face = crop_face(frame)
            t = transform(Image.fromarray(face)).unsqueeze(0).to(device)
            scores.append(torch.sigmoid(model(t)).item())
    avg_risk = float(np.mean(scores))
    variance = float(np.var(scores))
    verdict = 'DEEPFAKE' if avg_risk >= 0.50 else 'AUTHENTIC'
    return verdict, avg_risk, variance"""

# Render code as an image identical to the reference screenshot
lines = code_text.split('\n')

# Use Consolas or Courier New or Monospace font
font_size = 18
line_height = 27
padding_x = 40
padding_y = 35

try:
    font = ImageFont.truetype("consola.ttf", font_size)
except Exception:
    try:
        font = ImageFont.truetype("cour.ttf", font_size)
    except Exception:
        font = ImageFont.load_default()

# Calculate width and height
max_line_len = max(len(l) for l in lines)
img_width = 1100
img_height = padding_y * 2 + len(lines) * line_height

# Create image with off-white / light gray background matching the reference
bg_color = (248, 249, 250)
img = Image.new("RGB", (img_width, img_height), color=bg_color)
draw = ImageDraw.Draw(img)

# Syntax-like coloring matching clean IDE text
# Comments: #57606a (medium gray) or #008000
# Code: #24292e (dark slate)
for i, line in enumerate(lines):
    y = padding_y + i * line_height
    stripped = line.strip()
    if stripped.startswith("#"):
        text_color = (106, 115, 125)  # Muted gray for comments
    else:
        text_color = (36, 41, 46)     # Deep dark charcoal for code
    draw.text((padding_x, y), line, fill=text_color, font=font)

out_file = r"c:\Users\Sathwik A\OneDrive\Desktop\TrueLens_starter\truelens_code_implementation.png"
img.save(out_file, dpi=(300, 300))

# Save also in brain artifacts folder
brain_out = r"C:\Users\Sathwik A\.gemini\antigravity\brain\00c926f0-502b-4e60-bdbf-bf988d2ead67\truelens_code_implementation.png"
img.save(brain_out, dpi=(300, 300))

print("SUCCESS: Code image saved to", out_file)
