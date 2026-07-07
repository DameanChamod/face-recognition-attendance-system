import insightface
import numpy as np


class FaceEngine:
    def __init__(self):
        self.model = insightface.app.FaceAnalysis(name="buffalo_s")
        self.model.prepare(ctx_id=-1, det_size=(640, 640))

    def get_embedding(self, img):
        faces = self.model.get(img)

        if len(faces) == 0:
            return None

        return faces[0].embedding

    def get_faces(self, img):
        faces = self.model.get(img)

        results = []

        for face in faces:
            results.append({
                "bbox": face.bbox.tolist(),
                "embedding": face.embedding,
            })

        return results

    def cosine_similarity(self, emb1, emb2):
        emb1 = np.array(emb1, dtype=np.float32)
        emb2 = np.array(emb2, dtype=np.float32)

        norm1 = np.linalg.norm(emb1)
        norm2 = np.linalg.norm(emb2)

        if norm1 == 0 or norm2 == 0:
            return 0.0

        return float(np.dot(emb1, emb2) / (norm1 * norm2))