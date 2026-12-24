import torch
import torch.nn as nn
import torch.nn.functional as F

class TrueLensCNN(nn.Module):
    """
    Spatial Feature Extraction Convolutional Neural Network
    Designed to extract micro-texture anomalies, boundary artifacts, and lighting inconsistencies.
    Matches the architecture specified in TrueLens Chapter 4 (Implementation).
    """
    def __init__(self, num_classes=1):
        super(TrueLensCNN, self).__init__()
        # Conv Block 1
        self.conv1 = nn.Conv2d(3, 32, kernel_size=3, stride=1, padding=1)
        self.bn1 = nn.BatchNorm2d(32)
        self.pool1 = nn.MaxPool2d(2, 2)

        # Conv Block 2
        self.conv2 = nn.Conv2d(32, 64, kernel_size=3, stride=1, padding=1)
        self.bn2 = nn.BatchNorm2d(64)
        self.pool2 = nn.MaxPool2d(2, 2)

        # Conv Block 3
        self.conv3 = nn.Conv2d(64, 128, kernel_size=3, stride=1, padding=1)
        self.bn3 = nn.BatchNorm2d(128)
        self.pool3 = nn.MaxPool2d(2, 2)

        # Conv Block 4
        self.conv4 = nn.Conv2d(128, 256, kernel_size=3, stride=1, padding=1)
        self.bn4 = nn.BatchNorm2d(256)
        self.pool4 = nn.AdaptiveAvgPool2d((4, 4))

        # Fully connected layers
        self.fc1 = nn.Linear(256 * 4 * 4, 256)
        self.dropout = nn.Dropout(0.4)
        self.fc2 = nn.Linear(256, 64)
        self.classifier = nn.Linear(64, num_classes)

    def forward(self, x):
        # Extract hierarchical spatial feature maps
        x = self.pool1(F.relu(self.bn1(self.conv1(x))))
        x = self.pool2(F.relu(self.bn2(self.conv2(x))))
        x = self.pool3(F.relu(self.bn3(self.conv3(x))))
        x = self.pool4(F.relu(self.bn4(self.conv4(x))))
        
        feature_vector = torch.flatten(x, 1)
        h = F.relu(self.fc1(feature_vector))
        h = self.dropout(h)
        h = F.relu(self.fc2(h))
        out = torch.sigmoid(self.classifier(h))
        return out, feature_vector


class TrueLensCNNLSTM(nn.Module):
    """
    Hybrid CNN-LSTM Video Deepfake Detection Network
    Extracts spatial frame representations via CNN and temporal sequences via Bi-LSTM.
    Detects frame jitter, unnatural blinking, and facial boundary shearing across time.
    """
    def __init__(self, hidden_dim=128, num_layers=2, num_classes=1):
        super(TrueLensCNNLSTM, self).__init__()
        self.spatial_cnn = TrueLensCNN()
        # CNN output feature dimension is 256*4*4 = 4096
        self.lstm = nn.LSTM(
            input_size=4096,
            hidden_size=hidden_dim,
            num_layers=num_layers,
            batch_first=True,
            bidirectional=True
        )
        self.temporal_classifier = nn.Sequential(
            nn.Linear(hidden_dim * 2, 64),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(64, num_classes),
            nn.Sigmoid()
        )

    def forward(self, x):
        # x shape: (batch_size, seq_len, 3, H, W)
        batch_size, seq_len, C, H, W = x.size()
        c_in = x.view(batch_size * seq_len, C, H, W)
        
        _, features = self.spatial_cnn(c_in)
        r_in = features.view(batch_size, seq_len, -1)
        
        lstm_out, _ = self.lstm(r_in)
        # Sequence classification on last temporal state
        last_hidden = lstm_out[:, -1, :]
        out = self.temporal_classifier(last_hidden)
        return out, lstm_out
