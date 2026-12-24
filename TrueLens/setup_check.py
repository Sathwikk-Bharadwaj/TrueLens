import torch, cv2, fastapi
print("torch:", torch.__version__)
print("GPU available:", torch.cuda.is_available())
print("opencv:", cv2.__version__)
print("fastapi:", fastapi.__version__)
