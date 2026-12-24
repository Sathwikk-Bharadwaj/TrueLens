from reportlab.platypus import Preformatted, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib import colors

code_text = """# 1. Import libraries
import os, cv2, numpy as np, matplotlib.pyplot as plt, seaborn as sns
import torch, torch.nn as nn
from torchvision import models, transforms
from PIL import Image
from sklearn.model_selection import train_test_split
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
    m = 0.35
    x0, y0 = max(int(x - m * w), 0), max(int(y - m * h), 0)
    x1, y1 = min(int(x + w + m * w), img_rgb.shape[1]), min(int(y + h + m * h), img_rgb.shape[0])
    return img_rgb[y0:y1, x0:x1]
transform = transforms.Compose([
    transforms.Resize((224, 224)), transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])
# Stratified 70% train / 15% validation / 15% test split (leakage-free)
trainval_idx, test_idx = train_test_split(idx, test_size=0.15, stratify=y, random_state=42)
train_idx, val_idx = train_test_split(trainval_idx, test_size=0.15/0.85, stratify=y[trainval_idx], random_state=42)
y_test = y[test_idx]
# 3. Build the CNN Model (EfficientNet-B0 Forensic Backbone)
def build_truelens_model():
    model = models.efficientnet_b0(weights=models.EfficientNet_B0_Weights.DEFAULT)
    for param in model.features[:4].parameters(): param.requires_grad = False
    in_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(nn.Dropout(p=0.4), nn.Linear(in_features, 1))
    return model.to(device)
cnn = build_truelens_model()
criterion = nn.BCEWithLogitsLoss()
optimizer = torch.optim.Adam(filter(lambda p: p.requires_grad, cnn.parameters()), lr=1e-4)
# 4. Train Model with Validation
def train_epoch(model, loader):
    model.train(); total_loss, total_correct, n = 0.0, 0, 0
    for x, y in loader:
        x, y = x.to(device), y.float().unsqueeze(1).to(device)
        optimizer.zero_grad(); out = model(x); loss = criterion(out, y)
        loss.backward(); optimizer.step()
        preds = (torch.sigmoid(out) >= 0.5).int()
        total_loss += loss.item() * len(y); total_correct += (preds == y.int()).sum().item(); n += len(y)
    return total_loss / n, total_correct / n
# 5. Evaluate on 16 Video Keyframes & Temporal Consistency
def evaluate_video(model, keyframes_rgb):
    model.eval(); scores = []
    with torch.no_grad():
        for frame in keyframes_rgb:
            face = crop_face(frame)
            t = transform(Image.fromarray(face)).unsqueeze(0).to(device)
            scores.append(torch.sigmoid(model(t)).item())
    avg_risk, variance = float(np.mean(scores)), float(np.var(scores))
    verdict = 'DEEPFAKE' if avg_risk >= 0.50 else 'AUTHENTIC'
    return verdict, avg_risk, variance
# 6. Plot accuracy and loss curves
def plot_history(train_acc, val_acc, train_loss, val_loss):
    plt.figure(figsize=(10, 4))
    plt.subplot(1, 2, 1); plt.plot(train_acc, label='train', color='blue')
    plt.plot(val_acc, label='validation', color='orange'); plt.title('CNN - Accuracy'); plt.legend()
    plt.subplot(1, 2, 2); plt.plot(train_loss, label='train', color='blue')
    plt.plot(val_loss, label='validation', color='orange'); plt.title('CNN - Loss'); plt.legend()
    plt.tight_layout(); plt.show()
# 7. Classification report and confusion matrix
y_pred_probs = [torch.sigmoid(cnn(transform(Image.fromarray(crop_face(im))).unsqueeze(0).to(device))).item() for im in test_images]
y_pred = [1 if p >= 0.50 else 0 for p in y_pred_probs]
print(classification_report(y_test, y_pred, target_names=class_names))
cm = confusion_matrix(y_test, y_pred)
plt.figure(figsize=(10, 8))
sns.heatmap(cm, annot=False, cmap='Blues', xticklabels=class_names, yticklabels=class_names)
plt.xlabel('Predicted'); plt.ylabel('True'); plt.title('CNN Confusion Matrix'); plt.show()"""

lines = code_text.split('\n')
print('Num lines:', len(lines))

code_style = ParagraphStyle(
    'CodeStyle',
    fontName='Courier',
    fontSize=7.1,
    leading=8.6,
    textColor=colors.HexColor('#1f2937')
)

p_code = Preformatted(code_text, code_style)
pw, ph = p_code.wrap(475.28, 1000)
print('Preformatted size:', pw, ph)

code_table = Table([[p_code]], colWidths=[475.28])
code_table.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f6f8fa')),
    ('BOX', (0, 0), (-1, -1), 0.6, colors.HexColor('#c9d1d9')),
    ('TOPPADDING', (0, 0), (-1, -1), 4),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
    ('LEFTPADDING', (0, 0), (-1, -1), 6),
    ('RIGHTPADDING', (0, 0), (-1, -1), 6),
]))
tw, th = code_table.wrap(475.28, 1000)
print('Table wrapped size:', tw, th)
