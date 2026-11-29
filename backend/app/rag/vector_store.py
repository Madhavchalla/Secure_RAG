import os
import re
from typing import List, Dict, Any, Optional
import chromadb
from chromadb.utils import embedding_functions
from app.core.config import settings


class VectorStoreService:
    """
    ChromaDB interface managing local vector embeddings and
    mandatory pre-retrieval authorization metadata filtering.
    """

    def __init__(self):
        # Initialize persistent directory
        os.makedirs(settings.CHROMA_PERSIST_DIR, exist_ok=True)
        self.client = chromadb.PersistentClient(path=settings.CHROMA_PERSIST_DIR)

        # Initialize local SentenceTransformer embedding function
        self.embedding_fn = embedding_functions.SentenceTransformerEmbeddingFunction(
            model_name="all-MiniLM-L6-v2"
        )

        # Create or retrieve the secured collection
        self.collection = self.client.get_or_create_collection(
            name="ras_rag_documents",
            embedding_function=self.embedding_fn,
            metadata={"description": "Secured Document Embeddings with Pre-Retrieval ACLs"}
        )

    def add_chunks(self, chunks: List[Dict[str, Any]]) -> List[str]:
        """
        Embed and persist document chunks with bound authorization metadata.
        Each chunk item must contain: {chroma_id, content, metadata: {doc_id, filename, page, sensitivity, owner_id}}
        """
        if not chunks:
            return []

        ids = [c["chroma_id"] for c in chunks]
        documents = [c["content"] for c in chunks]
        metadatas = [c["metadata"] for c in chunks]

        self.collection.upsert(
            ids=ids,
            documents=documents,
            metadatas=metadatas,
        )
        return ids

    def search_authorized(
        self,
        query: str,
        authorized_doc_ids: List[int],
        top_k: int = 4
    ) -> List[Dict[str, Any]]:
        """
        CRITICAL MANDATORY ACCESS CONTROL (MAC):
        Performs semantic similarity search EXCLUSIVELY against documents
        where doc_id is in the authorized_doc_ids list.
        If authorized_doc_ids is empty, ZERO vectors are evaluated or returned.
        """
        if not authorized_doc_ids:
            return []

        # Construct ChromaDB metadata filter
        if len(authorized_doc_ids) == 1:
            where_filter = {"doc_id": authorized_doc_ids[0]}
        else:
            where_filter = {"doc_id": {"$in": authorized_doc_ids}}

        # 1. Semantic retrieval pool from ChromaDB
        pool_size = min(max(top_k * 4, 20), 30)
        results = self.collection.query(
            query_texts=[query],
            n_results=pool_size,
            where=where_filter,
            include=["documents", "metadatas", "distances"]
        )

        stop_words = {
            "what", "about", "the", "and", "for", "with", "this", "that",
            "from", "are", "was", "were", "how", "who", "when", "where",
            "which", "does", "can", "you", "tell", "give", "show", "please",
            "into", "have", "has", "had", "not", "but", "all", "any"
        }
        tokens = [
            w for w in re.findall(r"[a-z0-9]+", query.lower())
            if len(w) >= 3 and w not in stop_words
        ]

        candidates_by_id: Dict[str, Dict[str, Any]] = {}

        def _score_and_store(cid: str, content: str, meta: Dict[str, Any], dist: float):
            filename_lower = str(meta.get("filename", "")).lower()
            content_lower = content.lower()
            filename_hits = sum(1 for t in tokens if t in filename_lower)
            content_hits = sum(1 for t in tokens if t in content_lower)
            adjusted_dist = dist - (0.35 * filename_hits) - (0.12 * content_hits)

            existing = candidates_by_id.get(cid)
            if existing is None or adjusted_dist < existing["_score"]:
                candidates_by_id[cid] = {
                    "chroma_id": cid,
                    "content": content,
                    "metadata": meta,
                    "distance": dist,
                    "_score": adjusted_dist,
                }

        if results and results["ids"] and len(results["ids"][0]) > 0:
            for i in range(len(results["ids"][0])):
                dist = results["distances"][0][i] if results.get("distances") else 0.5
                _score_and_store(
                    results["ids"][0][i],
                    results["documents"][0][i],
                    results["metadatas"][0][i],
                    dist,
                )

        # 2. Keyword/filename hybrid rescue across authorized chunks
        if tokens:
            all_auth = self.collection.get(
                where=where_filter,
                include=["documents", "metadatas"]
            )
            if all_auth and all_auth.get("ids"):
                for i, cid in enumerate(all_auth["ids"]):
                    content = all_auth["documents"][i]
                    meta = all_auth["metadatas"][i]
                    filename_lower = str(meta.get("filename", "")).lower()
                    content_lower = content.lower()
                    if any(t in filename_lower or t in content_lower for t in tokens):
                        _score_and_store(cid, content, meta, 0.8)

        candidates = sorted(candidates_by_id.values(), key=lambda x: x["_score"])
        for c in candidates:
            c.pop("_score", None)

        return candidates[:top_k]

    def delete_document_vectors(self, doc_id: int) -> int:
        """
        Atomic vector purge: Deletes all vectors corresponding to a deleted document.
        Guarantees no stale or orphaned vectors can be retrieved post-deletion.
        """
        try:
            self.collection.delete(
                where={"doc_id": doc_id}
            )
            return True
        except Exception as e:
            print(f"[WARN] Failed to delete vectors for doc_id {doc_id}: {e}")
            return False

    def count_vectors(self) -> int:
        """Return total number of vectors in the collection."""
        return self.collection.count()


# Singleton vector store instance
vector_store = VectorStoreService()
